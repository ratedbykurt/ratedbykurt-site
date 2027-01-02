// The Sleep suite, inside. Built when somebody walks in.
import * as T from 'three';
import * as W from './world.js';
import {hooks, pop, sc} from './shops.js';
import {head as folkHead, skin} from './folk.js';
import {humming} from './sleep-sound.js';
const {G, at, box, cyl, sph, tor, limb, pot} = W, PI = Math.PI;
const NIGHT = '#232B57', DEEP = '#1A2046', VELVET = '#3F4A8C', VELVET2 = '#4C58A0', BRASS = '#D9AE62', WOOD = '#4A3226', MARBLE = '#E9E3E6', LINEN = '#EFEAF2', AMBER = '#FFB765';
export const BED = [.15, .05, -1.22], SPEAKER = [-1.75, 2.15], CAT = [.15, .56, 1.0], TENDER = [3.05, -2.6], LAMP = [3.5, .1];
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return {t, x, c, w, h}; };
const plane = (w, h, map, o = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), o.lit ? new T.MeshLambertMaterial({map}) : new T.MeshBasicMaterial({map, transparent: !!o.a, toneMapped: false, depthWrite: !o.a, ...(o.add ? {blending: T.AdditiveBlending} : {})})); m.receiveShadow = !!o.lit; m.userData.dyn = 1; return m; };
let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
const lathe = (pts, c) => { const m = cyl(.1, .1, .1, c); m.geometry = new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 24); return m; };

export function suite() {
  const g = G(), live = {}; sd = 11;
  // floor: dark walnut herringbone with a brass line
  const floor = canvas(1024, 768, (x, w, h) => { x.fillStyle = '#3A2820'; x.fillRect(0, 0, w, h); const L = 96, B = 24, S = Math.SQRT1_2; x.save(); x.rotate(PI / 4); const tones = ['#4B3428', '#533A2C', '#432E24', '#5A4030', '#483227'];
    for (let a = -40; a < 60; a++) for (let b = -14; b < 14; b++) { const X = a * B + b * L, Y = a * B - b * L; x.fillStyle = tones[Math.floor(rnd() * 5)]; x.fillRect(X, Y, L - 1.5, B - 1.5); x.fillStyle = tones[Math.floor(rnd() * 5)]; x.fillRect(X, Y + B, B - 1.5, L - 1.5); } x.restore(); x.strokeStyle = '#B98A3E'; x.lineWidth = 6; x.strokeRect(24, 24, w - 48, h - 48); });
  g.add(at(box(8.4, .3, 6.4, '#8A6630', .1), 0, -.32, 0), at(box(8, .04, 6, WOOD, .01), 0, 0, 0)); const fl = plane(8, 6, floor.t, {lit: 1}); fl.rotation.x = -PI / 2; fl.position.y = .046; g.add(fl);
  // walls: fluted midnight, brass lines, walnut base
  g.add(at(box(8.3, 3.5, .2, DEEP, .05), 0, 0, -3.1), at(box(.2, 3.5, 6.3, DEEP, .05), -4.1, 0, 0), at(box(8.4, .1, .3, BRASS, .03), 0, 3.5, -3.1), at(box(.3, .1, 6.4, BRASS, .03), -4.1, 3.5, 0), at(box(8, .3, .1, WOOD, .02), 0, .04, -2.97), at(box(.1, .3, 6, WOOD, .02), -3.97, .04, 0), at(box(8, .03, .12, BRASS, .01), 0, .34, -2.97), at(box(.12, .03, 6, BRASS, .01), -3.97, .34, 0));
  for (let i = 0; i < 40; i++) { const X = -3.9 + i * .2; g.add(at(cyl(.095, .095, 3.1, NIGHT, {}, 14), X, .37, -3.0)); }
  // the bed: scallop headboard in velvet, layered linen
  const [bx, by, bz] = BED, bed = G();
  bed.add(at(box(3.0, .32, 3.5, WOOD, .06), 0, .06, .02), at(box(3.04, .04, 3.54, BRASS, .02), 0, .2, .02), at(box(2.7, .4, 3.3, LINEN, .16), 0, .38, .02));
  for (let i = 0; i < 11; i++) { const u = (i - 5) / 5, h = 1.35 + .75 * Math.cos(u * 1.25); bed.add(at(box(.34, h, .22, i % 2 ? VELVET : VELVET2, .11), (i - 5) * .33, .1, -1.66)); }
  bed.add(at(box(3.9, .1, .26, BRASS, .03), 0, .06, -1.66));
  const made = G(at(box(2.86, .26, 2.3, VELVET, .12), 0, .66, .58), at(box(2.88, .29, .42, '#C9CDE6', .12), 0, .66, -.52), at(box(2.9, .3, .62, '#2B3569', .12), 0, .665, 1.12), at(box(2.92, .31, .05, BRASS, .02), 0, .665, .82),
    [-.66, .66].map(s => at(box(1.16, .3, .66, LINEN, .15), s, .76, -1.22)));
  live.cush = G([-.66, .66].map(s => at((() => { const p = box(.82, .56, .26, s < 0 ? VELVET2 : '#C9CDE6', .13); p.rotation.x = -.42; return p; })(), s * .92, .92, -.92)), at((() => { const p = box(.98, .3, .26, '#D9AE62', .13); p.rotation.x = -.3; return p; })(), 0, .9, -.68)); live.cush.userData.dyn = 1; bed.add(live.cush);
  bed.add(made); g.add(at(bed, bx, by, bz));
  // warm light hidden behind the headboard
  const glow = canvas(256, 256, (x, w, h) => { const q = x.createRadialGradient(128, 150, 10, 128, 150, 128); q.addColorStop(0, '#FFB765AA'); q.addColorStop(.5, '#FF9A3C44'); q.addColorStop(1, '#FF9A3C00'); x.fillStyle = q; x.fillRect(0, 0, w, h); }); live.halo = plane(6.2, 4, glow.t, {a: 1, add: 1}); g.add(at(live.halo, bx, 1.75, -2.885));
  // the moon and her phases
  const moonT = canvas(256, 256, (x) => { x.fillStyle = '#FFE9BE'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.fillStyle = '#EBCB8E66'; for (const [a, b, r] of [[90, 90, 30], [160, 130, 22], [110, 170, 26], [180, 80, 14], [70, 140, 12], [150, 195, 13]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } });
  const full = new T.Mesh(new T.CircleGeometry(.36, 48), new T.MeshBasicMaterial({map: moonT.t, toneMapped: false})); full.userData.dyn = 1; g.add(at(full, bx, 2.92, -2.84), at(plane(1.8, 1.8, glow.t, {a: 1, add: 1}), bx, 2.88, -2.86));
  for (const [i, d] of [[1, .52], [2, .16]]) for (const s of [-1, 1]) { const r = .2, sh = new T.Shape(); sh.absarc(0, 0, r, -PI / 2, PI / 2, false); const k = d - .34; sh.quadraticCurveTo(-k * 2.4 * r / .34 * .5, 0, 0, -r); const m = W.ext(sh, .03, BRASS); if (s > 0) m.rotation.z = PI; g.add(at(m, bx + s * (i * .55 + .1), 2.92 - i * .05, -2.88)); }
  // bedside tables, carafe, alarm
  const table = () => G(cyl(.36, .36, .52, WOOD), Array.from({length: 18}, (_, i) => at(cyl(.045, .045, .5, '#5C4030', {}, 10), Math.cos(i * PI / 9) * .35, .01, Math.sin(i * PI / 9) * .35)), at(cyl(.4, .4, .05, MARBLE), 0, .52, 0), at(cyl(.405, .405, .02, BRASS), 0, .5, 0));
  g.add(at(table(), -1.72, .05, -2.38), at(table(), 2.04, .05, -2.38));
  { const l = new T.PointLight('#FF9F45', 7, 7, 1.5); l.position.set(bx, 2.5, -2.1); g.add(l); live.l1 = l; }
  // the floor lamp: far too bright for a bedroom, and you can switch it off
  { live.shade = new T.MeshBasicMaterial({color: '#FFE3AE', toneMapped: false}); const s = cyl(.17, .33, .42, '#fff', {}, 28); s.material = live.shade; s.castShadow = false; s.userData.dyn = 1; g.add(at(G(cyl(.27, .3, .05, BRASS), cyl(.028, .028, 1.72, BRASS), at(tor(.33, .012, BRASS).rotateX(PI / 2), 0, 1.68, 0), limb([.2, 1.7, 0], [.2, 1.42, 0], .006, BRASS), at(sph(.028, BRASS), .2, 1.4, 0)), LAMP[0], .05, LAMP[1]), at(s, LAMP[0], 1.73, LAMP[1])); live.l3 = new T.PointLight('#FFE0A8', 9, 7, 1.5); live.l3.position.set(LAMP[0] - .25, 1.9, LAMP[1]); g.add(live.l3); }
  const clock = canvas(256, 128, x => { x.fillStyle = '#10142E'; x.fillRect(0, 0, 256, 128); x.fillStyle = AMBER; x.font = '600 78px Montserrat'; x.textAlign = 'center'; x.fillText('07:00', 128, 92); }); g.add(at(box(.36, .24, .16, WOOD, .06), -1.5, .62, -2.14, .2)); const cf = plane(.3, .15, clock.t); g.add(at(cf, -1.482, .74, -2.055, .2));
  g.add(at(cyl(.06, .08, .2, '#BFD0EC', {a: .6}), 2.22, .62, -2.18), at(cyl(.045, .04, .1, '#BFD0EC', {a: .6}), 2.02, .62, -2.1));
  // the window with the night outside, and velvet curtains
  const view = canvas(1024, 768, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#070B24'); q.addColorStop(.45, '#1B2660'); q.addColorStop(.68, '#4A4F95'); q.addColorStop(1, '#1B2660'); x.fillStyle = q; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { x.globalAlpha = .3 + rnd() * .7; x.fillStyle = '#FFF6DE'; x.beginPath(); x.arc(rnd() * w, rnd() * h * .6, .8 + rnd() * 2, 0, 7); x.fill(); } x.globalAlpha = 1;
    const m = x.createRadialGradient(690, 190, 20, 690, 190, 230); m.addColorStop(0, '#FFF1CC'); m.addColorStop(.2, '#FFE9B888'); m.addColorStop(1, '#FFE9B800'); x.fillStyle = m; x.fillRect(0, 0, w, h); x.fillStyle = '#FFF4D8'; x.beginPath(); x.arc(690, 190, 58, 0, 7); x.fill();
    for (const [c, y, a, s] of [['#2E3A7C', 470, 90, 1.3], ['#1E2860', 520, 70, 2.1], ['#111843', 565, 44, 3.2]]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 64; i++) { const u = i / 64; x.lineTo(u * w, y - Math.abs(Math.sin(u * PI * s + s)) * a - Math.sin(u * 23 * s) * 7); } x.lineTo(w, h); x.fill(); }
    x.fillStyle = '#151D4E'; x.fillRect(0, 600, w, 168); for (let i = 0; i < 46; i++) { x.fillStyle = `rgba(255,236,190,${.5 - i * .009})`; const W2 = 20 + rnd() * 90; x.fillRect(690 - W2 / 2 + (rnd() - .5) * 30, 604 + i * 3.5, W2, 1.6); } });
  const vw = plane(4.3, 2.75, view.t); vw.rotation.y = PI / 2; g.add(at(vw, -3.985, 1.85, -.3)); live.view = vw;
  for (const z of [-2.45, -1.02, .42, 1.85]) g.add(at(box(.09, 2.86, .07, BRASS, .02), -3.95, .42, z)); for (const y of [.42, 3.2]) g.add(at(box(.09, .07, 4.36, BRASS, .02), -3.95, y, -.3));
  g.add(limb([-3.7, 3.32, -2.75], [-3.7, 3.32, 2.2], .035, BRASS));
  live.curt = [-1, 1].map(s => { const p = G(Array.from({length: 13}, (_, i) => at(cyl(.115, .14, 3.18, i % 2 ? '#323C78' : '#3D488A', {}, 14), 0, 0, -s * (i * .19 + .08)))); p.userData.dyn = 1; p.position.set(-3.72, .08, s < 0 ? -2.72 : 2.16); g.add(p); return p; });
  // reading chair by the window
  g.add(at(G(at(cyl(.62, .56, .34, VELVET2), 0, .14, 0), at(cyl(.58, .6, .12, '#5B68B4'), 0, .46, 0), Array.from({length: 9}, (_, i) => { const a = PI + (i - 4) * .33; return at(box(.25, .72 - Math.abs(i - 4) * .055, .2, i % 2 ? VELVET : VELVET2, .09), Math.sin(a) * .58, .3, Math.cos(a) * .58, a); }), [0, 1, 2, 3].map(i => at(cyl(.03, .02, .15, BRASS), Math.cos(i * PI / 2 + .8) * .42, 0, Math.sin(i * PI / 2 + .8) * .42))), -2.7, .05, 1.55, 2.0), at(G(cyl(.22, .24, .03, BRASS), cyl(.03, .03, .5, BRASS), at(cyl(.3, .3, .04, MARBLE), 0, .5, 0)), SPEAKER[0], .05, SPEAKER[1]));
  live.ring = new T.MeshBasicMaterial({color: '#5C6BC4', toneMapped: false}); { const ring = tor(.115, .018, '#fff'); ring.material = live.ring; ring.castShadow = false; ring.rotation.x = PI / 2; ring.userData.dyn = 1; g.add(at(cyl(.145, .155, .32, '#5A618C'), SPEAKER[0], .59, SPEAKER[1]), at(cyl(.13, .145, .02, '#23284C'), SPEAKER[0], .91, SPEAKER[1]), at(ring, SPEAKER[0], .935, SPEAKER[1])); }
  // rug, bench, and the cat who lives here
  const rugT = canvas(1024, 640, (x, w, h) => { x.fillStyle = '#313B74'; x.fillRect(0, 0, w, h); x.strokeStyle = '#C79B52'; x.lineWidth = 8; x.strokeRect(34, 34, w - 68, h - 68); x.lineWidth = 3; x.strokeRect(54, 54, w - 108, h - 108); x.fillStyle = '#E9D2A0'; for (let i = 0; i < 70; i++) { const a = 80 + rnd() * (w - 160), b = 80 + rnd() * (h - 160), r = 1.5 + rnd() * 4; x.beginPath(); x.moveTo(a, b - r * 2.4); x.quadraticCurveTo(a, b, a + r * 2.4, b); x.quadraticCurveTo(a, b, a, b + r * 2.4); x.quadraticCurveTo(a, b, a - r * 2.4, b); x.quadraticCurveTo(a, b, a, b - r * 2.4); x.fill(); } });
  const rg = plane(5, 3.1, rugT.t, {lit: 1}); rg.rotation.x = -PI / 2; g.add(at(box(5.06, .04, 3.16, '#262E5E', .02), .25, .04, 1.1), at(rg, .25, .086, 1.1));
  g.add(at(G(at(box(1.9, .22, .62, VELVET2, .1), 0, .3, 0), at(box(1.92, .03, .64, BRASS, .01), 0, .3, 0), [[-.82, -.22], [.82, -.22], [-.82, .22], [.82, .22]].map(([a, b]) => at(cyl(.03, .02, .31, BRASS), a, 0, b))), .15, .05, 1.0));
  const fur = '#C6BFC9', dark = '#8E8798', cat = G(at(sph(.24, fur, 1.35, .62, .95), 0, .13, 0), at(sph(.13, fur, 1.05, .92, 1), .27, .13, .12), at(sph(.05, '#EFEAF2', 1.2, .8, 1), .33, .095, .2), at(sph(.016, '#E9A79B'), .345, .115, .245), [-1, 1].map(s => { const e = new T.Mesh(new T.ConeGeometry(.05, .1, 4), sph(.1, dark).material); e.position.set(.27 + s * .07, .25, .1); return e; }), [-1, 1].map(s => { const e = tor(.022, .006, '#3a2c34', {}, PI); e.rotation.set(0, .35, PI); return at(e, .31 + s * .05, .14, .235 - s * .02); }), Array.from({length: 22}, (_, i) => { const a = 2.7 - i * .1; return at(sph(.052 - i * .0008, i > 16 ? dark : fur), Math.cos(a) * .35, .06, Math.sin(a) * .26); })); cat.userData.dyn = 1; g.add(at(cat, ...CAT)); live.cat = cat;
  // the pillow bar: lit walnut shelves
  const [tx, tz] = TENDER, glowM = new T.MeshBasicMaterial({color: '#E0924A', toneMapped: false}), back = box(1.46, 2.7, .04, '#fff', .01); back.material = glowM; back.castShadow = false;
  g.add(at(G(at(box(1.66, 2.95, .1, WOOD, .02), 0, 0, -.24), at(back, 0, .14, -.18), [-.8, .8].map(x => at(box(.08, 2.95, .5, WOOD, .02), x, 0, 0)), [.02, .78, 1.5, 2.22, 2.9].map(y => at(box(1.66, .06, .5, WOOD, .02), 0, y, 0)), [.84, 1.56, 2.28].map(y => at(box(1.5, .015, .02, BRASS, .005), 0, y, .25)),
    [[-.38, .08, '#C9CDE6'], [.38, .08, VELVET2], [-.38, .32, LINEN], [.38, .32, '#D9AE62']].map(([a, b, c]) => at(box(.64, .24, .4, c, .11), a, b, .02)), [[-.38, .84, LINEN, .34], [.38, .84, '#F4CFDC', .26]].map(([a, b, c, h]) => at(box(.64, h, .4, c, .12), a, b, .02)), [-.45, 0, .45].map((a, i) => G(at(box(.3, .4 - i * .05, .22, ['#C9CDE6', '#2B3569', '#F4CFDC'][i], .03), a, 1.56, .04), at(box(.2, .08, .01, i === 1 ? BRASS : '#FFFDF9', .003), a, 1.7, .155))), at(cyl(.16, .17, .17, LINEN), -.36, 2.28, .02), at(cyl(.1, .1, .02, BRASS), -.36, 2.45, .02), at(tor(.17, .035, VELVET), .3, 2.47, .02), at(sph(.05, BRASS), .3, 2.65, .02)), tx, .05, tz));
  const cl = new T.PointLight('#FFB765', 3.4, 3.4, 1.7); cl.position.set(tx, 1.6, tz + .9); g.add(cl); live.l2 = cl;
  // thermostat
  const temp = canvas(256, 256, x => { x.fillStyle = '#10142E'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#8FB4FF'; x.lineWidth = 12; x.beginPath(); x.arc(128, 128, 104, PI * .75, PI * 1.35); x.stroke(); x.fillStyle = '#FFFDF9'; x.font = '600 84px Montserrat'; x.textAlign = 'center'; x.fillText('18°', 136, 156); }); const th = new T.Mesh(new T.CircleGeometry(.2, 40), new T.MeshBasicMaterial({map: temp.t, toneMapped: false})); th.userData.dyn = 1; const rim = cyl(.235, .235, .05, BRASS); rim.rotation.x = PI / 2; g.add(at(rim, 2.04, 2.1, -2.9), at(th, 2.04, 2.1, -2.84));
  // the phone bed: a small brass box far from the pillow
  g.add(at(G(cyl(.26, .3, .04, BRASS), cyl(.035, .035, .74, BRASS), at(cyl(.34, .34, .04, MARBLE), 0, .74, 0), at(box(.42, .1, .3, WOOD, .03), 0, .78, 0), at(box(.36, .02, .24, VELVET, .01), 0, .87, 0)), 3.25, .05, 1.55, -.4));
  g.add(at(box(.17, .022, .32, '#14161f', .01), 3.25, .945, 1.55, -.4));
  g.add(at(pot(1.55, '#4C6A6A'), -3.35, .05, -2.5), at(pot(1.2, '#567272'), 3.45, .05, 2.45));
  live.want = {curtain: 0, light: 1}; live.is = {curtain: 0, light: 1}; live.play = false;
  live.zz = [0, 1, 2].map(i => { const m = W.text('z', .34, .34, '#FFE9BE', null, 190); m.material = new T.MeshBasicMaterial({map: m.material.map, transparent: true, opacity: 0, depthWrite: false, toneMapped: false}); m.userData.dyn = 1; m.visible = false; g.add(m); return m; }); live.g = g;
  g.userData.live = live; live.step = step.bind(null, live); return g;
}
let tm = 0; const E = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), idle = new T.Color('#5C6BC4'), lit = new T.Color('#FFD894'), lamp = new T.Color('#FFE3AE');

// ---------- one night. A game score: curtain, lamp and sound
const NIGHT_S = 18, piano = () => !['Music off', KL('Music off')].includes(document.querySelector('[data-music]').textContent);
const check = l => [[l.want.curtain, 4, 'The curtains were closed.', 'The moon looked at you all night.'], [l.want.light ? 0 : 1, 3, 'The lamp was off.', 'The lamp was on. You dreamed of a supermarket.'], [humming() ? 1 : piano() ? .67 : 0, 3, 'The sleep frequency was playing.', humming() || !piano() ? 'It was so quiet that you heard yourself think.' : 'The piano was nice, but the speaker hums you deeper.']];
export function lie(l, me, v) {
  const [x, y, z] = BED, b = G(), {robe} = v, sk = skin(v), head = folkHead(v, {shut: true, down: .3}); head.position.set(0, 1.2, -.98); head.rotation.set(-PI / 2 + .12, 0, 0);
  l.body = sph(1, VELVET2, .4, .2, 1.08); b.add(head, at(sph(.3, robe, 1.15, .5, .8), 0, 1.02, -.6), at(l.body, 0, .97, .38), limb([-.3, 1.1, -.5], [-.12, 1.2, -.12], .075, robe), limb([.3, 1.1, -.5], [.12, 1.2, -.12], .075, robe), at(sph(.08, sk), -.05, 1.21, -.08), at(sph(.08, sk), .06, 1.22, -.06)); b.userData.dyn = 1; at(b, x - .66, y, z); l.g.add(b);
  l.cush.visible = false; me.visible = false; const c = check(l), bad = c.filter(q => q[0] < 1).map(q => q[3]), good = ['Deep and quiet.', 'Not even the cat moves.', 'The best part of the night.'];
  l.sleep = {t: 0, k: 0, b, c, say: ['Eyes closed.', ...[...bad, ...good].slice(0, 3), 'Good morning.']}; return l.sleep.say[0];
}
export function night(l, dt, me, calm) {
  const s = l.sleep; s.t += dt; s.k = Math.min(1, s.t / NIGHT_S); const h = 23 + s.k * 8, H = Math.floor(h) % 24, M = Math.floor(h % 1 * 6) * 10;
  l.body.scale.y = .2 + (calm ? 0 : Math.sin(s.t * 1.7) * .018); l.zz.forEach((m, i) => { const q = (s.t * .32 + i / 3) % 1; m.visible = s.t > 1 && s.k < .93; m.material.opacity = Math.sin(q * PI) * .9; m.position.set(BED[0] - .5 + q * .5 + Math.sin(q * 6 + i) * .06, 1.5 + q * 1.15, BED[2] - .85); m.scale.setScalar(.5 + q * .8); m.rotation.y = .5; });
  return [`${String(H).padStart(2, '0')}:${String(M).padStart(2, '0')}`, s.say[Math.min(4, Math.floor(s.k * 4.6))], s.k >= 1];
}
export function rise(l, me) {
  const s = l.sleep; if (!s) return ''; l.sleep = null; l.g.remove(s.b); l.cush.visible = true; l.zz.forEach(m => m.visible = false); me.visible = true; me.position.set(-1.95, .05, -.1); me.rotation.y = 0;
  if (s.k < 1) return 'Up too early. That night does not count.';
  const n = Math.round(s.c.reduce((a, [k, w]) => a + k * w, 0)); l.slept = n; hooks.did('sleep', n);
  pop(`<div class="morn"><h2>Good morning.</h2><p class="big">${sc(n)}</p><p>${n === 10 ? 'A perfect night.' : 'Here is what the night was like.'}</p><ul>${s.c.map(([k, , a, b]) => `<li class="${k === 1 ? 'y' : 'n'}">${k === 1 ? a : b}</li>`).join('')}</ul><p class="fine">A game score, not a measurement of your body.</p><div class="acts"><button data-close>Get up</button></div></div>`, 1); return '';
}
export const setLights = (l, sun, sky) => { l.sun = sun; l.sky = sky; l.base = [sun.intensity, sky.intensity]; };
function step(l, dt, calm) {
  l.is.light = E(l.is.light, l.want.light, calm ? 40 : 7, dt); { const k = l.is.light, n = l.sleep ? Math.min(1, l.sleep.t * 1.2) : 0, day = l.sleep ? Math.max(0, l.sleep.k - .9) * 10 : 0, dark = 1 - .55 * n * (1 - day); l.l3.intensity = 9 * k; l.shade.color.set('#5A5470').lerp(lamp, k); l.l1.intensity = (2.2 + 4.8 * k) * (1 - .6 * n * (1 - k)); l.l2.intensity = 1.4 + 2 * k; l.halo.material.opacity = .3 + .7 * k; if (l.sun) { l.sun.intensity = l.base[0] * (.72 + .28 * k) * dark + day * .7 * (1 - l.is.curtain); l.sky.intensity = l.base[1] * (.7 + .3 * k) * dark + day * .35; } l.view.material.color.setScalar(1 + day * .9); }
  tm += dt; l.is.curtain = E(l.is.curtain, l.want.curtain, calm ? 40 : 2.6, dt); l.curt.forEach(c => c.scale.z = .3 + .7 * l.is.curtain);
  l.ring.color.copy(l.play ? lit : idle); if (l.play && !calm) l.ring.color.multiplyScalar(.78 + Math.sin(tm * 2) * .22);
  const z = calm ? 0 : Math.sin(tm * 1.5); l.cat.scale.set(1 + z * .008, 1 + z * .045 + (l.purr > 0 ? Math.sin(tm * 60) * .008 : 0), 1); if (l.purr > 0) l.purr -= dt;
}
