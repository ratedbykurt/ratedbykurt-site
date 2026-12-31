// The Recovery room, inside: a red light arch, a cold plunge arch, three windows. Built when somebody walks in.
import * as T from 'three';
import * as W from './world.js';
import {hooks, store} from './shops.js';
const {G, at, box, cyl, sph, tor, limb} = W, PI = Math.PI;
const CLAY = '#C56A4A', DEEP = '#A64E33', STONE = '#EFE0CB', STONE2 = '#E2CDB2', COPPER = '#C98455', WOOD = '#7A4630', CREAM = '#FBF2E6', INK = '#3E3432';
export const RED = [-1.55, -2.86], TUB = [2.0, -1.2], R = 1.12, WATER = .925;
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const glowing = (map, o = {}) => new T.MeshBasicMaterial({map, toneMapped: false, ...o});
const plane = (w, h, m) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.receiveShadow = !!m.isMeshLambertMaterial; p.userData.dyn = 1; return p; };
const add = {transparent: true, depthWrite: false, blending: T.AdditiveBlending};
let sd = 5; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
const arch = (w, h) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, PI, 0, true); s.lineTo(w / 2, 0); s.closePath(); return s; };
// an arch frame, and an arch filled with a picture (u0 to u1 = which slice of it)
const frame = (w, h, b, c, d = .16) => { const s = arch(w + b * 2, h + b); s.holes.push(arch(w, h)); return W.ext(s, d, c); };
const filled = (w, h, m, u0 = 0, u1 = 1) => { const g = new T.ShapeGeometry(arch(w, h), 32), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, u0 + (p.getX(i) / w + .5) * (u1 - u0), p.getY(i) / h); const o = new T.Mesh(g, m); o.receiveShadow = !!m.isMeshLambertMaterial; o.userData.dyn = 1; return o; };
const flutes = (r, h, n, c, q) => Array.from({length: n}, (_, i) => at(cyl(q, q, h, c, {}, 12), Math.cos(i * 2 * PI / n) * r, 0, Math.sin(i * 2 * PI / n) * r));

export function recovery() {
  const g = G(), live = {on: false, k: 0, t: -1, duck: 0}; sd = 5;
  // floor: large pale stone with copper lines and a ring around the plunge
  const floor = canvas(1536, 1152, (x, w, h) => { const S = 192; x.fillStyle = '#D9C09F'; x.fillRect(0, 0, w, h);
    for (let a = 0; a < 8; a++) for (let b = 0; b < 6; b++) { x.fillStyle = ['#EBD9C0', '#E7D3B8', '#EEDDC6', '#E9D6BC'][Math.floor(rnd() * 4)]; x.fillRect(a * S + 1.5, b * S + 1.5, S - 3, S - 3); x.save(); x.beginPath(); x.rect(a * S + 2, b * S + 2, S - 4, S - 4); x.clip(); for (let i = 0; i < 5; i++) { x.strokeStyle = i % 2 ? '#D3B896' : '#F6EADA'; x.globalAlpha = .35; x.lineWidth = 2 + rnd() * 7; const y = b * S + rnd() * S; x.beginPath(); x.moveTo(a * S, y); x.bezierCurveTo(a * S + 60, y + rnd() * 26 - 13, a * S + 130, y + rnd() * 26 - 13, a * S + S, y + rnd() * 20 - 10); x.stroke(); } x.restore(); }
    const cx = (TUB[0] + 4) * S, cy = (TUB[1] + 3) * S; x.fillStyle = '#C56A4A'; x.beginPath(); x.arc(cx, cy, 1.78 * S, 0, 7); x.fill(); x.strokeStyle = '#E9C49A'; x.lineWidth = 7; for (const q of [1.7, 1.4]) { x.beginPath(); x.arc(cx, cy, q * S, 0, 7); x.stroke(); } x.fillStyle = '#EBD9C0'; for (let i = 0; i < 40; i++) { const a = i * PI / 20; x.beginPath(); x.arc(cx + Math.cos(a) * 1.55 * S, cy + Math.sin(a) * 1.55 * S, 7, 0, 7); x.fill(); }
    x.strokeStyle = '#B8733F'; x.lineWidth = 6; x.strokeRect(30, 30, w - 60, h - 60); });
  const fl = plane(8, 6, new T.MeshLambertMaterial({map: floor})); fl.rotation.x = -PI / 2; fl.position.y = .046; g.add(at(box(8.4, .3, 6.4, DEEP, .1), 0, -.32, 0), at(box(8, .04, 6, STONE2, .01), 0, 0, 0), fl);
  // walls: hand-finished clay, fluted stone below, a copper line between
  const plaster = canvas(1024, 512, (x, w, h) => { x.fillStyle = CLAY; x.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { x.globalAlpha = .05 + rnd() * .05; x.fillStyle = rnd() > .5 ? '#E08E68' : '#9C4529'; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 30 + rnd() * 90, 10 + rnd() * 34, rnd() * 3, 0, 7); x.fill(); } });
  const pm = new T.MeshLambertMaterial({map: plaster}), bw = plane(8, 3.5, pm), lw = plane(6, 3.5, pm); lw.rotation.y = PI / 2; g.add(at(bw, 0, 1.75, -2.995), at(lw, -3.995, 1.75, 0));
  g.add(at(box(8.3, 3.5, .2, CLAY, .05), 0, 0, -3.1), at(box(.2, 3.5, 6.3, CLAY, .05), -4.1, 0, 0), at(box(8.4, .12, .34, STONE, .04), 0, 3.5, -3.1), at(box(.34, .12, 6.4, STONE, .04), -4.1, 3.5, 0));
  g.add(at(box(8, .72, .05, STONE2, .01), 0, .04, -2.98), at(box(.05, .72, 6, STONE2, .01), -3.98, .04, 0), at(box(8, .05, .12, COPPER, .02), 0, .76, -2.95), at(box(.12, .05, 6, COPPER, .02), -3.95, .76, 0));
  for (let i = 0; i < 44; i++) g.add(at(cyl(.075, .075, .7, STONE, {}, 10), -3.9 + i * .18, .05, -2.94)); for (let i = 0; i < 33; i++) g.add(at(cyl(.075, .075, .7, STONE, {}, 10), -3.94, .05, -2.85 + i * .18));
  // three arched windows, one long view: warm hills, still water, a low sun
  const view = canvas(1536, 1024, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#86A9C4'); q.addColorStop(.3, '#F0C9B4'); q.addColorStop(.55, '#FFD9A0'); q.addColorStop(1, '#F4B27C'); x.fillStyle = q; x.fillRect(0, 0, w, h);
    const s = x.createRadialGradient(800, 470, 20, 800, 470, 360); s.addColorStop(0, '#FFF8DE'); s.addColorStop(.18, '#FFEDB6CC'); s.addColorStop(1, '#FFE0A000'); x.fillStyle = s; x.fillRect(0, 0, w, h); x.fillStyle = '#FFFBEA'; x.beginPath(); x.arc(800, 470, 62, 0, 7); x.fill();
    for (const [c, y, a, k, o] of [['#D9A08F', 590, 120, 1.7, .4], ['#C07C68', 640, 95, 2.4, 1.9], ['#96584A', 690, 62, 3.3, .7]]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 96; i++) { const u = i / 96; x.lineTo(u * w, y - Math.abs(Math.sin(u * PI * k + o)) * a - Math.sin(u * 19 * k) * 5); } x.lineTo(w, h); x.fill(); }
    const l = x.createLinearGradient(0, 700, 0, h); l.addColorStop(0, '#F3BE92'); l.addColorStop(1, '#5E9AA0'); x.fillStyle = l; x.fillRect(0, 705, w, h); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,246,214,${.7 - i * .01})`; const L = 30 + rnd() * 130; x.fillRect(800 - L / 2 + (rnd() - .5) * 50, 712 + i * 5, L, 2.4); }
    x.fillStyle = '#7C8A5C'; for (let i = 0; i < 26; i++) { const X = rnd() * w, H = 40 + rnd() * 70; x.beginPath(); x.ellipse(X, h - 6, 34 + rnd() * 40, H, 0, 0, 7); x.fill(); } });
  live.view = glowing(view); [-1.62, 0, 1.62].forEach((z, i) => { const a = filled(1.2, 2.25, live.view, 1 - (i + 1) / 3 + .02, 1 - i / 3 - .02); a.rotation.y = PI / 2; const f = frame(1.2, 2.25, .13, STONE, .2); f.rotation.y = PI / 2; g.add(at(a, -3.95, .85, .1 - z), at(f, -3.99, .85, .1 - z), at(box(.34, .07, 1.5, STONE, .03), -3.86, .8, .1 - z)); });
  // the red light arch: a wall of tiny lamps
  const leds = canvas(512, 900, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#B5262A'); q.addColorStop(1, '#8E1A20'); x.fillStyle = q; x.fillRect(0, 0, w, h); for (let a = 0; a < 11; a++) for (let b = 0; b < 20; b++) { const X = 26 + a * 46, Y = 24 + b * 45, r = x.createRadialGradient(X, Y, 1, X, Y, 22); r.addColorStop(0, '#FFF0E0'); r.addColorStop(.28, '#FF9A78'); r.addColorStop(.6, '#FF4A38AA'); r.addColorStop(1, '#FF2A2000'); x.fillStyle = r; x.fillRect(X - 23, Y - 23, 46, 46); } });
  const soft = canvas(256, 256, x => { const q = x.createRadialGradient(128, 128, 4, 128, 128, 128); q.addColorStop(0, '#FFFFFFCC'); q.addColorStop(.45, '#FFFFFF4D'); q.addColorStop(1, '#FFFFFF00'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); });
  live.leds = glowing(leds); g.add(at(filled(1.6, 2.75, live.leds), RED[0], .1, RED[1]), at(frame(1.6, 2.75, .2, STONE, .26), RED[0], .05, RED[1] - .1), at(frame(1.6, 2.75, .035, COPPER, .3), RED[0], .06, RED[1] - .1));
  live.halo = glowing(soft, {...add, color: '#FF4B33', opacity: 0}); live.pool = glowing(soft, {...add, color: '#FF5238', opacity: 0}); const hp = plane(5.2, 5.4, live.halo), pp = plane(5, 4.4, live.pool); pp.rotation.x = -PI / 2; g.add(at(hp, RED[0], 1.6, -2.52), at(pp, RED[0], .09, -1.3));
  g.add(at(cyl(.62, .66, .1, STONE), RED[0], .05, -1.95), at(tor(.6, .018, COPPER), RED[0], .15, -1.95)); g.children.at(-1).rotation.x = PI / 2;
  live.lamp = new T.PointLight('#FF3322', 0, 9, 1.3); live.lamp.position.set(RED[0], 1.7, -1.7); g.add(live.lamp);
  // between the arches: a lit shelf with the small tools
  const X0 = .3, roll = (c, r = .12, w = .5) => { const m = cyl(r, r, w, c); m.rotation.z = PI / 2; m.position.x = w / 2; return G(m); }, back = plane(.9, 2.2, new T.MeshBasicMaterial({color: '#F3B988', toneMapped: false}));
  live.back = back.material; g.add(G(at(back, X0, 1.98, -2.9), [.84, 1.42, 2.0, 2.58, 3.08].map(y => at(box(.98, .05, .34, WOOD, .015), X0, y, -2.78)), [-.49, .49].map(x => at(box(.05, 2.29, .34, WOOD, .015), X0 + x, .84, -2.78))));
  g.add(at(G([0, 1, 2].map(i => at(box(.52 - i * .02, .11, .24, [CREAM, '#E9B99B', CREAM][i], .05), 0, i * .11, 0))), X0 - .12, .89, -2.76), at(cyl(.07, .08, .26, '#8FB9BC'), X0 + .32, .89, -2.76),
    at(roll('#6F8F86', .135, .62), X0, 1.605, -2.76), at(G(cyl(.05, .06, .24, INK), at(roll(INK, .072, .32), .05, .27, 0), at(roll(COPPER, .05, .08), -.15, .27, 0), at(sph(.06, '#FFFDF9'), -.22, .27, 0)), X0 - .16, 2.05, -2.74), at(G(cyl(.035, .035, .2, CREAM), at(roll('#9CCAD2', .075, .26), 0, .25, 0)), X0 + .26, 2.05, -2.74),
    at(W.pot(.55, '#8C9A72'), X0 - .2, 2.6, -2.75), at(cyl(.1, .07, .2, COPPER), X0 + .25, 2.63, -2.76));
  // the cold arch: teal hand-cut tiles behind a round stone tub
  const tiles = canvas(768, 1024, (x, w, h) => { x.fillStyle = '#DCE6DA'; x.fillRect(0, 0, w, h); const c = ['#2F7F86', '#3B9198', '#25707A', '#56A6A8', '#317A8C', '#6FB6B4']; for (let b = 0; b < 24; b++) for (let a = -1; a < 18; a++) { x.fillStyle = c[Math.floor(rnd() * 6)]; x.fillRect(a * 46 + (b % 2) * 23 + 1.5, b * 43 + 1.5, 43, 40); x.fillStyle = '#FFFFFF1C'; x.fillRect(a * 46 + (b % 2) * 23 + 4, b * 43 + 4, 38, 9); } });
  live.tiles = new T.MeshLambertMaterial({map: tiles}); g.add(at(filled(2.1, 2.95, live.tiles), TUB[0], .06, -2.86), at(frame(2.1, 2.95, .2, STONE, .26), TUB[0], .05, -2.96), at(frame(2.1, 2.95, .035, COPPER, .3), TUB[0], .06, -2.96));
  const tub = G(cyl(R, R - .04, .9, STONE2, {}, 64), flutes(R, .84, 46, STONE, .085), at(cyl(R + .13, R + .13, .07, STONE, {}, 64), 0, .84, 0)); tub.children.at(-1).material = tub.children[0].material;
  const rim = tor(R + .02, .06, STONE), lip = tor(R - .07, .022, COPPER); rim.rotation.x = lip.rotation.x = PI / 2; tub.add(at(rim, 0, .92, 0), at(lip, 0, .955, 0)); g.add(at(tub, TUB[0], .05, TUB[1]));
  live.water = canvas(512, 512, (x, w, h) => { x.fillStyle = '#5FB9C2'; x.fillRect(0, 0, w, h); x.lineCap = 'round'; for (let i = 0; i < 90; i++) { const X = rnd() * w, Y = rnd() * h, r = 14 + rnd() * 34, a = rnd() * 6; x.strokeStyle = i % 3 ? '#8FD6D8' : '#D6F4F1'; x.globalAlpha = .55; x.lineWidth = 2 + rnd() * 4; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { x.beginPath(); x.arc(X + dx, Y + dy, r, a, a + 1.5 + (i % 5) * .3); x.stroke(); } } }); live.water.wrapS = live.water.wrapT = T.RepeatWrapping;
  live.wm = new T.MeshLambertMaterial({map: live.water, emissive: '#2E8E9A', emissiveIntensity: .25}); const water = new T.Mesh(new T.CircleGeometry(R - .06, 48), live.wm); water.receiveShadow = true; water.userData.dyn = 1; water.rotation.x = -PI / 2; g.add(at(water, TUB[0], WATER + .05, TUB[1]));
  live.ice = [[-.62, -.35], [.55, -.5], [.68, .2], [-.5, .5], [.1, -.75], [-.82, .1]].map(([a, b], i) => { const c = box(.21 + i % 3 * .03, .17, .21, '#F1FBFC', .04, {e: .18}); c.userData.dyn = 1; g.add(at(c, TUB[0] + a, WATER, TUB[1] + b, i)); return c; });
  // copper spout with falling water
  g.add(limb([TUB[0], 2.05, -2.84], [TUB[0], 2.05, -2.12], .055, COPPER), limb([TUB[0], 2.05, -2.12], [TUB[0], 1.9, -2.05], .055, COPPER), at(sph(.12, COPPER, 1, 1, .4), TUB[0], 2.05, -2.82));
  live.fall = canvas(64, 256, (x, w, h) => { for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,255,255,${.35 + rnd() * .5})`; const Y = rnd() * h, L = 40 + rnd() * 90, X = rnd() * w; for (const d of [-h, 0]) x.fillRect(X, Y + d, 3 + rnd() * 6, L); } x.fillStyle = 'rgba(190,232,236,.45)'; x.fillRect(0, 0, w, h); }); live.fall.wrapS = live.fall.wrapT = T.RepeatWrapping;
  const fw = new T.Mesh(new T.CylinderGeometry(.045, .07, 1.02, 14, 1, true), new T.MeshBasicMaterial({map: live.fall, transparent: true, depthWrite: false})); fw.userData.dyn = 1; g.add(at(fw, TUB[0], 1.4, -2.04)); live.foam = [0, 1, 2].map(i => { const f = tor(.12, .014, '#F4FEFF', {ns: 1}); f.material = new T.MeshBasicMaterial({color: '#F4FEFF', transparent: true, depthWrite: false}); f.rotation.x = PI / 2; f.userData.dyn = 1; g.add(at(f, TUB[0], WATER + .065, -2.04)); return f; });
  g.add(at(box(1.15, .28, .42, STONE, .06), TUB[0], .05, .22), at(box(1.15, .52, .3, STONE, .06), TUB[0], .05, .02), at(box(.6, .02, .3, '#E9B99B', .01), TUB[0] + .1, .33, .27));
  // the lounger: one soft curve on a walnut foot, with the boots standing beside it
  const curve = new T.CatmullRomCurve3([[-1.12, 1.3], [-.86, .95], [-.42, .52], [0, .44], [.42, .6], [.8, .52], [1.12, .3]].map(([a, b]) => new T.Vector3(a, b, 0))), pts = curve.getPoints(30), pad = (k, w, c) => { const s = new T.Shape(), n = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(30, i + 1)], L = Math.hypot(b.x - a.x, b.y - a.y); return [-(b.y - a.y) / L * k, (b.x - a.x) / L * k]; }); pts.forEach((p, i) => i ? s.lineTo(p.x + n[i][0], p.y + n[i][1]) : s.moveTo(p.x + n[i][0], p.y + n[i][1])); [...pts].reverse().forEach((p, i) => s.lineTo(p.x - n[30 - i][0], p.y - n[30 - i][1])); s.closePath(); const m = W.ext(s, w, c, {b: .05}); m.rotation.y = -PI / 2; m.position.x = w / 2; return m; };
  const seat = G(pad(.07, .86, CREAM), at(pad(.03, .8, WOOD), .4, -.12, 0), at(box(.5, .3, .8, WOOD, .06), 0, 0, 0), at((() => { const p = cyl(.12, .12, .6, DEEP); p.rotation.z = PI / 2; p.position.x = .3; return G(p); })(), 0, 1.2, -.84), at(box(.9, .05, .5, '#E9B99B', .02), 0, .6, .62));
  seat.children[4].rotation.x = -.02;
  g.add(at(seat, -2.45, .05, .75, .5));
  const rug = canvas(512, 512, (x, w, h) => { x.fillStyle = '#F3E2CC'; x.beginPath(); x.arc(256, 256, 256, 0, 7); x.fill(); x.strokeStyle = CLAY; for (const [r, l] of [[238, 7], [222, 3], [128, 3]]) { x.lineWidth = l; x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); } x.fillStyle = CLAY; for (let i = 0; i < 24; i++) { x.save(); x.translate(256, 256); x.rotate(i * PI / 12); x.beginPath(); x.ellipse(0, -176, 9, 34, 0, 0, 7); x.fill(); x.restore(); } });
  const rg = new T.Mesh(new T.CircleGeometry(1.62, 64), new T.MeshLambertMaterial({map: rug})); rg.receiveShadow = true; rg.userData.dyn = 1; rg.rotation.x = -PI / 2; g.add(at(cyl(1.64, 1.64, .03, '#E2C6A6', {}, 64), -1.95, .04, .95), at(rg, -1.95, .075, .95));
  const boot = x => G(at(box(.27, .2, .5, INK, .09), x, 0, .1), at(cyl(.155, .135, .74, INK), x, .1, 0), [.24, .42, .6].map(y => at(tor(.152, .02, COPPER), x, y, 0)), at(tor(.14, .03, '#5A4C48'), x, .83, 0)); const boots = G(boot(-.18), boot(.18)); boots.traverse(o => { if (o.geometry?.type === 'TorusGeometry') o.rotation.x = PI / 2; }); g.add(at(boots, BOOTS[0], .08, BOOTS[1], .35));
  // the acupressure mat with its little pillow
  const mat = canvas(512, 768, (x, w, h) => { x.fillStyle = '#A9553A'; x.fillRect(0, 0, w, h); for (let a = 0; a < 9; a++) for (let b = 0; b < 13; b++) { const X = 36 + a * 55, Y = 42 + b * 57; x.fillStyle = '#FBE9D8'; x.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 10 : 20, q = i * PI / 8; x.lineTo(X + Math.cos(q) * r, Y + Math.sin(q) * r); } x.fill(); x.fillStyle = '#A9553A'; x.beginPath(); x.arc(X, Y, 4, 0, 7); x.fill(); } });
  const mp = plane(.9, 1.45, new T.MeshLambertMaterial({map: mat})); mp.rotation.x = -PI / 2; const mg = G(at(box(.96, .05, 1.5, '#8F4229', .02), 0, 0, 0), at(mp, 0, .054, 0), at((() => { const p = cyl(.14, .14, .74, '#A9553A'); p.rotation.z = PI / 2; p.position.x = .37; p.position.y = .14; return G(p); })(), 0, .04, -.78)); mp.userData.dyn = 1; g.add(at(mg, MAT[0], .05, MAT[1], -.32));
  // green: an olive tree in the corner, a low bowl in front
  const olive = G(cyl(.36, .26, .52, STONE), at(cyl(.32, .32, .02, '#5B4336'), 0, .51, 0), limb([0, .5, 0], [.06, 1.35, .02], .05, '#8A6A50'), limb([.05, 1.1, 0], [-.22, 1.65, .05], .035, '#8A6A50'), limb([.05, 1.2, 0], [.3, 1.7, 0], .035, '#8A6A50'), [[0, 2.0, 0, .44], [-.34, 1.75, .1, .33], [.38, 1.8, .02, .34], [.1, 1.62, .3, .27], [-.05, 2.3, -.05, .28]].map(([a, b, c, r], i) => at(sph(r, i % 2 ? '#8C9A72' : '#7E8D64', 1, .82, 1), a, b, c)));
  g.add(at(olive, -3.3, .05, -2.35), at(W.pot(1.25, '#8C9A72'), 3.5, .05, 2.45));
  // warm light behind the arches
  const up = new T.PointLight('#FFB37A', 3, 5, 1.6); up.position.set(X0, 2.3, -1.9); g.add(up); live.up = up; live.cool = new T.PointLight('#7FE6F0', 2, 3.6, 1.4); live.cool.position.set(TUB[0] + .1, 1.75, -1.75); g.add(live.cool);
  // who swims by after a minute
  const duck = G(at(sph(.13, '#FFD04A', 1.25, .85, 1), 0, .07, 0), at(sph(.09, '#FFD04A'), .1, .21, 0), at(sph(.04, '#F08A3C', 1.3, .5, 1), .2, .2, 0), at(sph(.014, '#2e2a26'), .165, .235, .05), at(sph(.014, '#2e2a26'), .165, .235, -.05), at(sph(.05, '#FFDB70', 1, .7, .8), -.15, .13, 0)); duck.userData.dyn = 1; duck.visible = false; duck.traverse(o => o.userData.dyn = 1); g.add(duck); live.duckO = duck;
  live.puffs = [0, 1, 2, 3].map(() => { const p = new T.Mesh(new T.SphereGeometry(.07, 12, 10), new T.MeshBasicMaterial({color: '#fff', transparent: true, opacity: 0, depthWrite: false})); p.userData.dyn = 1; g.add(p); return p; });
  g.userData.live = live; live.step = step.bind(null, live); return g;
}
const BOOTS = [-1.15, 1.35], MAT = [.95, 1.75];

// the lights of the room are handed over by game.js once it stands
const DAY = new T.Color('#FBEDE2'), DUSK = new T.Color('#43161A'), white = new T.Color('#fff'), rose = new T.Color('#C9503F'), low = new T.Color('#6E3A35'), pinkS = new T.Color('#FF9A80');
let tm = 0;
export const setLights = (l, s, sun, sky) => { l.s = s; l.sun = sun; l.sky = sky; l.base = [sun.intensity, sky.intensity, sun.color.clone(), sky.color.clone()]; paint(l); };
function paint(l) { const k = l.k; l.leds.color.setScalar(.6 + .4 * k); l.halo.opacity = .06 + .6 * k; l.pool.opacity = .5 * k; l.lamp.intensity = 15 * k; l.cool.intensity = 2 + 9 * k; l.up.intensity = 3 - 2 * k; l.view.color.copy(white).lerp(low, k); l.back.color.set('#F3B988').lerp(rose, k * .7);
  if (!l.s) return; l.s.background.copy(DAY).lerp(DUSK, k); l.sun.intensity = l.base[0] * (1 - .8 * k); l.sky.intensity = l.base[1] * (1 - .55 * k); l.sun.color.copy(l.base[2]).lerp(pinkS, k); l.sky.color.copy(l.base[3]).lerp(pinkS, k * .6); }
function step(l, dt, calm) {
  tm += dt; const to = l.on ? 1 : 0; if (l.k !== to) { l.k += (to - l.k) * (1 - Math.exp(-(calm ? 40 : 2.4) * dt)); if (Math.abs(l.k - to) < .004) l.k = to; paint(l); }
  if (calm) return; l.water.offset.set(Math.sin(tm * .13) * .12 + tm * .012, tm * .02); l.fall.offset.y += dt * 1.7;
  l.ice.forEach((c, i) => { c.position.y = WATER - .02 + Math.sin(tm * 1.3 + i * 1.7) * .022; c.rotation.y += dt * (i % 2 ? .08 : -.06); c.rotation.z = Math.sin(tm + i) * .07; });
  l.foam.forEach((f, i) => { const k = (tm * .8 + i / 3) % 1; f.scale.setScalar(.5 + k * 2); f.material.opacity = .7 * (1 - k); });
}

// ---------- your minute in the cold
const LINES = [[0, 'Cold! Breathe out slowly.'], [6, 'Drop your shoulders.'], [14, 'In through the nose.'], [21, 'And out, nice and long.'], [30, 'Half a minute. Look at you.'], [38, 'Look out of the window.'], [47, 'Somebody lives in here. Wait for it.'], [60, 'There he is. He never gets cold.'], [75, 'He likes you.'], [90, 'He is telling the others about you.'], [120, 'Two minutes. The tub is yours now.'], [150, 'Your tea is getting cold too.']];
export const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
export const best = () => store.get('cold', 0);
export function dip(l, me) { l.t = 0; l.duckO.visible = false; me.position.set(TUB[0] - .05, .05, TUB[1] + .12); me.rotation.y = .5; return LINES[0][1]; }
export function dipStep(l, dt, me, calm) {
  l.t += dt; const t = l.t, sink = Math.min(1, t / .8), e = 1 - (1 - sink) ** 3; me.position.y = .6 - .7 * e + (calm ? 0 : Math.sin(t * 1.4) * .012); const sh = calm ? 0 : Math.max(.25, 1 - t / 25); me.rotation.z = Math.sin(t * 38) * .013 * sh; me.position.x = TUB[0] - .05 + Math.sin(t * 43) * .006 * sh;
  l.puffs.forEach((p, i) => { const q = (t * .42 + i * .13) % 1, on = q < .75 && t > 1 && !calm; p.material.opacity = on ? .3 * (1 - q / .75) : 0; const a = me.rotation.y + .75; p.position.set(me.position.x + Math.sin(a) * (.42 + q * .5), 1.22 + q * .4 + i * .03, me.position.z + Math.cos(a) * (.42 + q * .5)); p.scale.setScalar(.4 + q * 1.1); });
  const d = l.duckO; if (t > 60) { const k = Math.min(1, (t - 60) / 1.2), a = calm ? .6 : (t - 60) * .32 + 2.6; d.visible = true; d.position.set(TUB[0] + Math.cos(a) * .72, WATER + .02 - (1 - k) * .4 + (calm ? 0 : Math.sin(t * 2) * .015), TUB[1] + Math.sin(a) * .72); d.rotation.y = -a - PI / 2; d.rotation.z = calm ? 0 : Math.sin(t * 2.4) * .08; }
  let s = LINES[0][1]; for (const [a, x] of LINES) if (t >= a) s = x; return s;
}
export function dry(l, me) { const s = Math.floor(l.t), b = best(); l.t = -1; l.duckO.visible = false; l.puffs.forEach(p => p.material.opacity = 0); if (s > b) store.set('cold', s); me.rotation.z = 0; me.position.set(TUB[0] - .2, .05, .85); me.rotation.y = 0; return s < 3 ? 'That was a toe dip. It counts.' : s > b ? `You stayed ${clock(s)}. That is your best.` : `You stayed ${clock(s)}. Your best is ${clock(b)}.`; }

// ---------- walking up to things. [x, z, distance, what]
export const SOLID = [[TUB[0], TUB[1], 1.42], [TUB[0], -2.05, 1.36, 1.0], [TUB[0], .15, .72, .42], [-2.45, .75, .78], [-2.75, .15, .55], [-2.05, 1.45, .5], [BOOTS[0], BOOTS[1], .42], [-3.3, -2.35, .55], [3.5, 2.45, .45]];
export const SPOTS = [[RED[0], -1.75, 1.25, 'red'], [TUB[0], .95, 1.05, 'plunge'], [.3, -2.2, .85, 'tools'], [BOOTS[0] + .35, BOOTS[1] + .35, .95, 'boots'], [MAT[0], MAT[1], .85, 'mat']];
const show = id => () => hooks.detail(id);
export const about = (k, l) => k === 'red' ? (l?.on ? ['The red light', 'Everything glows. Even you.', 'Switch it off', () => l.on = false] : ['The red light', 'One switch and the whole room turns red.', 'Switch it on', () => l.on = true])
  : k === 'plunge' ? ['The cold plunge', best() ? `Your best is ${clock(best())}. Can you beat it?` : 'How long can you stay? Something swims by after a minute.', 'Get in', () => hooks.dip()]
  : k === 'tools' ? ['The massage gun', 'Power, weight and how loud it is on the sofa.', 'See the card', show('relief')]
  : k === 'boots' ? ['The compression boots', 'Fit, noise and how my legs feel after.', 'See the card', show('boots')]
  : ['The acupressure mat', 'The first minute hurts. What about minute ten?', 'See the card', show('shakti')];
