// The Massage room, inside: a moon window, an oil bar that changes the air, a table of warm stones to stack. Built when somebody walks in.
import * as T from 'three';
import * as W from './world.js';
import {hooks, store} from './shops.js';
const {at, box, cyl, sph, tor, limb} = W, PI = Math.PI, G = (...k) => W.G(...k.flat(9));
const GREEN = '#5C6B4C', DEEP = '#46533A', WALL = '#D3D9BF', CREAM = '#FBF6EA', STONE = '#EFE6D3', BRASS = '#CFAE66', WOOD = '#7A5236', DARK = '#5E3D28', ROCK = '#4E4B49';
const BED = [.05, -.05], BAR = [2.45, -2.62], SPA = [-3.1, .95], DISH = [2.45, 1.05], TOP = .56;
const YAW = Math.atan2(9.5, 17), U = [Math.cos(YAW), -Math.sin(YAW)];     // stones swing across the screen
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const glowing = (map, o = {}) => new T.MeshBasicMaterial({map, toneMapped: false, ...o}), lit = map => new T.MeshLambertMaterial({map});
const dyn = m => { m.traverse(o => o.userData.dyn = 1); return m; }, plane = (w, h, m) => { const p = dyn(new T.Mesh(new T.PlaneGeometry(w, h), m)); p.receiveShadow = !!m.isMeshLambertMaterial; return p; }, disc = (r, m) => { const p = dyn(new T.Mesh(new T.CircleGeometry(r, 64), m)); p.receiveShadow = !!m.isMeshLambertMaterial; return p; };
const flat = (o, y = PI / 2) => { o.rotation.x = y; return o; }, roll = (c, r, w) => { const m = cyl(r, r, w, c); m.rotation.z = PI / 2; m.position.x = w / 2; return G(m); };
let sd = 5; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
const PEB = new T.SphereGeometry(1, 40, 28), pebble = (r, h, c) => { const m = sph(1, c); m.geometry = PEB; m.scale.set(r, h, r * .84); return m; };

// the air of the room: name, bottle, room, sun, sky, how bright, petals
const AIR = [
  {n: '', bg: '#E9EDDD', sun: '#FFEBD0', sky: '#FFF8E8', k: 1, w: '#FFFFFF', p: null},
  {n: 'Lavender', c: '#8F78C9', bg: '#6F64A0', sun: '#C9B4FF', sky: '#B7A6F0', k: .62, w: '#C9B8F5', p: '#B49BEA', say: 'The room turns violet and slow.'},
  {n: 'Eucalyptus', c: '#4F9A76', bg: '#A9CDB4', sun: '#D9FFDF', sky: '#C4F0D2', k: .85, w: '#D4F5DC', p: '#7DB08C', say: 'Green, sharp and wide awake.'},
  {n: 'Orange blossom', c: '#F09A3E', bg: '#F8D19A', sun: '#FFC27A', sky: '#FFDDAE', k: .95, w: '#FFDDAA', p: '#FFF7E6', say: 'Late sun and white petals.'},
  {n: 'Rose', c: '#D9647F', bg: '#EDB9C2', sun: '#FFB9C0', sky: '#FFD0D4', k: .85, w: '#FFCDD6', p: '#E88AA0', say: 'Pink everywhere. No excuses.'}];

export function massage() {
  const g = G(), put = g.add.bind(g), live = {air: 0, t: 0, st: null}; sd = 5; g.add = (...k) => put(...k.flat(9));
  // floor: herringbone oak inside a green stone border
  const floor = canvas(1536, 1152, (x, w, h) => { x.fillStyle = '#B98E63'; x.fillRect(0, 0, w, h); const a = 34, b = 136, C = ['#CFA67A', '#C89D70', '#D6B087', '#C2976B', '#CBA276']; x.save(); x.translate(w / 2, h / 2); x.rotate(PI / 4); x.translate(-w, -w);
    for (let r = 0; r < 92; r++) for (let q = -4; q < 16; q++) { const X = r * a + q * b * 2 - (r % 1), Y = r * a; for (const v of [0, 1]) { const px = v ? X + b : X, py = v ? Y + a - b : Y, pw = v ? a : b, ph = v ? b : a; x.fillStyle = C[Math.floor(rnd() * 5)]; x.fillRect(px + 1, py + 1, pw - 2, ph - 2); x.fillStyle = '#8A5F3A22'; if (v) x.fillRect(px + 6 + rnd() * 18, py + 4, 2, ph - 8); else x.fillRect(px + 4, py + 6 + rnd() * 18, pw - 8, 2); } } x.restore();
    x.strokeStyle = GREEN; x.lineWidth = 84; x.strokeRect(0, 0, w, h); x.strokeStyle = BRASS; x.lineWidth = 6; x.strokeRect(46, 46, w - 92, h - 92); });
  g.add(at(box(8.4, .3, 6.4, DEEP, .1), 0, -.32, 0), at(box(8, .04, 6, '#B98E63', .01), 0, 0, 0), at(flat(plane(8, 6, lit(floor)), -PI / 2), 0, .046, 0));
  // walls: soft limewash, fluted green below, a brass line between
  const lime = canvas(1024, 512, (x, w, h) => { x.fillStyle = WALL; x.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { x.globalAlpha = .05 + rnd() * .06; x.fillStyle = rnd() > .5 ? '#E6E9D2' : '#A3AD88'; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 30 + rnd() * 90, 10 + rnd() * 34, rnd() * 3, 0, 7); x.fill(); } });
  const lw = plane(6, 3.5, lit(lime)); lw.rotation.y = PI / 2; g.add(at(plane(8, 3.5, lit(lime)), 0, 1.75, -2.995), at(lw, -3.995, 1.75, 0));
  g.add(at(box(8.3, 3.5, .2, WALL, .05), 0, 0, -3.1), at(box(.2, 3.5, 6.3, WALL, .05), -4.1, 0, 0), at(box(8.4, .12, .34, CREAM, .04), 0, 3.5, -3.1), at(box(.34, .12, 6.4, CREAM, .04), -4.1, 3.5, 0));
  g.add(at(box(8, .82, .05, DEEP, .01), 0, .04, -2.98), at(box(.05, .82, 6, DEEP, .01), -3.98, .04, 0), at(box(8, .05, .13, BRASS, .02), 0, .86, -2.95), at(box(.13, .05, 6, BRASS, .02), -3.95, .86, 0));
  for (let i = 0; i < 44; i++) g.add(at(cyl(.075, .075, .8, GREEN, {}, 10), -3.9 + i * .18, .05, -2.94)); for (let i = 0; i < 33; i++) g.add(at(cyl(.075, .075, .8, GREEN, {}, 10), -3.94, .05, -2.85 + i * .18));
  // the moon window: a bamboo garden in the morning mist
  const view = canvas(1024, 1024, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#BFD9D6'); q.addColorStop(.45, '#F6EBCB'); q.addColorStop(1, '#DCE6C4'); x.fillStyle = q; x.fillRect(0, 0, w, h);
    const s = x.createRadialGradient(640, 330, 20, 640, 330, 330); s.addColorStop(0, '#FFFDF0'); s.addColorStop(.3, '#FFF3C8AA'); s.addColorStop(1, '#FFF3C800'); x.fillStyle = s; x.fillRect(0, 0, w, h); x.fillStyle = '#FFFDF2'; x.beginPath(); x.arc(640, 330, 84, 0, 7); x.fill();
    for (const [c, y, a, k, o] of [['#B4CBBB', 560, 170, 1.4, .5], ['#93B29B', 650, 130, 2.1, 1.7], ['#6F9478', 740, 90, 2.8, .4]]) { const f = x.createLinearGradient(0, y - a, 0, y + 170); f.addColorStop(0, c); f.addColorStop(1, '#EAF0D8'); x.fillStyle = f; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 96; i++) { const u = i / 96; x.lineTo(u * w, y - Math.abs(Math.sin(u * PI * k + o)) * a - Math.sin(u * 17 * k) * 5); } x.lineTo(w, h); x.fill(); }
    x.fillStyle = '#A9D0CC'; x.fillRect(0, 850, w, 174); x.fillStyle = '#FFFFFF66'; for (let i = 0; i < 26; i++) x.fillRect(560 + (rnd() - .5) * 340, 858 + i * 6, 50 + rnd() * 110, 2.5);
    for (const X of [70, 150, 205, 310, 880, 940]) { const r = 10 + rnd() * 9, d = rnd() > .5; x.fillStyle = d ? '#4F7048' : '#6B8B55'; x.fillRect(X - r, 0, r * 2, h); x.fillStyle = '#FFFFFF2E'; x.fillRect(X - r + 3, 0, r * .6, h); x.fillStyle = '#33502F'; for (let y = rnd() * 120; y < h; y += 118 + rnd() * 24) x.fillRect(X - r - 2, y, r * 2 + 4, 5); }
    for (let i = 0; i < 120; i++) { const left = rnd() > .4, X = left ? rnd() * 390 : 770 + rnd() * 254, Y = rnd() ** 1.5 * 640; x.save(); x.translate(X, Y); x.rotate(.5 + rnd() * 1.9); x.fillStyle = ['#4C7145', '#6C9157', '#87A968', '#3E6040'][i % 4]; x.beginPath(); x.ellipse(0, 0, 46 + rnd() * 26, 8, 0, 0, 7); x.fill(); x.restore(); } });
  const MX = -1.05, MY = 2.03; live.view = glowing(view); g.add(at(disc(1.17, live.view), MX, MY, -2.93), at(tor(1.24, .12, CREAM), MX, MY, -2.92), at(tor(1.13, .025, BRASS), MX, MY, -2.84), at(box(2.1, .1, .42, CREAM, .04), MX, .84, -2.8));
  g.add(at(G(cyl(.13, .1, .26, '#8FA58C'), limb([0, .2, 0], [-.1, .72, 0], .016, DARK), limb([-.08, .6, 0], [.18, .95, 0], .012, DARK), [[-.12, .74], [-.02, .64], [.08, .84], [.2, .97], [-.2, .62]].map(([a, b], i) => at(sph(.07, i % 2 ? '#F4CFDC' : '#FFF3F5', 1, .8, 1), a, b, 0))), MX + .72, .94, -2.76));
  // the oil bar: walnut, a pale stone top, and a lit arch with four big bottles
  const sh = new T.Shape(); sh.moveTo(-1.02, 0); sh.lineTo(-1.02, 1); sh.absarc(0, 1, 1.02, PI, 0, true); sh.lineTo(1.02, 0); sh.closePath(); const back = canvas(256, 512, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#E9BC7E'); q.addColorStop(1, '#FFE9BD'); x.fillStyle = q; x.fillRect(0, 0, w, h); });
  live.arch = glowing(back); const ag = new T.ShapeGeometry(sh, 32), uv = ag.attributes.uv, ap = ag.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ap.getX(i) / 2.04 + .5, ap.getY(i) / 2.02); g.add(at(dyn(new T.Mesh(ag, live.arch)), BAR[0], 1.05, -2.93));
  const so = new T.Shape(); so.moveTo(-1.17, 0); so.lineTo(-1.17, 1); so.absarc(0, 1, 1.17, PI, 0, true); so.lineTo(1.17, 0); so.closePath(); so.holes.push(sh); g.add(at(W.ext(so, .2, WOOD), BAR[0], 1.05, -2.97), at(box(1.9, .05, .3, WOOD, .015), BAR[0], 2.08, -2.8));
  g.add(at(G(box(2.5, .9, .62, DARK, .05), Array.from({length: 16}, (_, i) => at(cyl(.07, .07, .84, WOOD, {}, 10), -1.17 + i * .156, .02, .31)), at(box(2.66, .1, .76, STONE, .04), 0, .9, 0), at(box(2.52, .035, .66, BRASS, .01), 0, .87, .01)), BAR[0], .05, BAR[1]));
  const bottle = (c, s = 1) => { const b = G(cyl(.13, .14, .34, c, {e: .22}), at(sph(.133, c, 1, .55, 1, {e: .22}), 0, .34, 0), at(cyl(.045, .05, .1, BRASS), 0, .39, 0), at(sph(.062, CREAM), 0, .52, 0), at(box(.15, .13, .02, CREAM, .008), 0, .1, .132)); b.scale.setScalar(s); return b; };
  live.bottles = AIR.slice(1).map((a, i) => { const b = dyn(bottle(a.c, 1.12)); g.add(at(b, BAR[0] - .84 + i * .42, 1.06, -2.58)); return b; });
  g.add([['#D9BE86', -.62], ['#8FA58C', -.3], ['#E6CBB2', .02], ['#A8794E', .34]].map(([c, x], i) => at(bottle(c, .72 + (i % 2) * .14), BAR[0] + x, 2.13, -2.8)), at(W.pot(.55, '#8A9A6B'), BAR[0] + .68, 2.13, -2.8));
  // the diffuser breathes out whatever is in the air
  const dif = G(cyl(.17, .2, .12, WOOD), at(sph(.19, CREAM, 1, 1.05, 1), 0, .24, 0), at(cyl(.04, .06, .05, BRASS), 0, .42, 0)); g.add(at(dif, BAR[0] + .98, 1.05, -2.54));
  live.mist = [0, 1, 2, 3, 4].map(() => { const p = dyn(new T.Mesh(new T.SphereGeometry(.12, 14, 10), new T.MeshBasicMaterial({color: '#fff', transparent: true, opacity: 0, depthWrite: false}))); g.add(p); return p; });
  // the table: fluted walnut, thick mattress, a sage throw and a sprig on top
  const N = 13, tb = G(box(1.16, .62, 2.56, DARK, .05), Array.from({length: N}, (_, i) => [-1, 1].map(q => at(cyl(.09, .09, .6, WOOD, {}, 10), q * .57, .01, -1.17 + i * 2.34 / (N - 1)))), Array.from({length: 6}, (_, i) => [-1, 1].map(q => at(cyl(.09, .09, .6, WOOD, {}, 10), -.46 + i * .184, .01, q * 1.27))), at(box(1.3, .06, 2.72, BRASS, .02), 0, .62, 0), at(box(1.42, .26, 2.86, CREAM, .12), 0, .67, 0), at(box(1.5, .1, 1.25, '#93A07A', .05), 0, .87, .72), at(box(1.52, .115, .2, '#B9C3A0', .05), 0, .87, .14),
    at(box(.78, .15, .42, '#FFFDF9', .07), 0, .92, -.98), at(flat(tor(.23, .1, '#FFFDF9')), 0, .84, -1.68), at(box(.1, .06, .5, BRASS, .02), 0, .7, -1.5));
  tb.add(at(G([-.1, .1].map(x => at(roll('#FFFDF9', .11, .62), 0, .11, x * 1.15)), at(roll('#E3C9B0', .11, .62), 0, .3, 0)), 0, .97, .92), limb([-.12, .99, .44], [.24, .99, .3], .012, "#6B7D50"), ...[0, 1, 2, 3, 4, 5].map(i => at(sph(.055, i % 2 ? '#7E9468' : '#93A97B', 1.3, .35, .8), -.1 + i * .065, 1.0, .43 - i * .026 + (i % 2 ? .055 : -.055), .5)));
  g.add(at(tb, BED[0], .05, BED[1]));
  const rug = canvas(1024, 1024, x => { x.fillStyle = '#F3ECDA'; x.beginPath(); x.arc(512, 512, 512, 0, 7); x.fill(); x.strokeStyle = '#8A9A6B'; for (const [r, l] of [[482, 12], [456, 5], [330, 5]]) { x.lineWidth = l; x.beginPath(); x.arc(512, 512, r, 0, 7); x.stroke(); } for (let i = 0; i < 40; i++) { x.save(); x.translate(512, 512); x.rotate(i * PI / 20); x.fillStyle = i % 2 ? '#8A9A6B' : '#C9A25C'; x.beginPath(); x.ellipse(0, -393, 10, 44, 0, 0, 7); x.fill(); x.restore(); } });
  g.add(at(cyl(1.96, 1.96, .03, '#D9CFB4', {}, 64), BED[0], .04, BED[1] + .1), at(flat(disc(1.94, lit(rug)), -PI / 2), BED[0], .075, BED[1] + .1));
  // the head spa: a stone bowl under a brass half ring that rains
  const chaise = G(at(box(1.5, .3, .78, WOOD, .06), .95, .02, 0), at(box(1.62, .2, .9, CREAM, .1), .98, .3, 0), (() => { const b = box(.95, .19, .88, CREAM, .09); b.rotation.z = -.5; return at(b, .36, .55, 0); })(), at(roll('#93A07A', .1, .6), .03, .86, 0)); chaise.children[3].rotation.y = PI / 2;
  const bowl = G(cyl(.3, .36, .62, STONE), Array.from({length: 16}, (_, i) => at(cyl(.045, .05, .6, CREAM, {}, 8), Math.cos(i * PI / 8) * .33, .01, Math.sin(i * PI / 8) * .33)), at(cyl(.5, .3, .2, STONE), 0, .62, 0), at(flat(tor(.47, .045, CREAM)), 0, .83, 0));
  live.wm = lit(canvas(256, 256, (x, w, h) => { x.fillStyle = '#9AD0CC'; x.fillRect(0, 0, w, h); x.strokeStyle = '#E3F7F2'; x.lineWidth = 4; for (const r of [28, 56, 86, 112]) { x.beginPath(); x.arc(128, 128, r, 0, 7); x.stroke(); } })); live.pool = flat(disc(.45, live.wm), -PI / 2);
  g.add(at(chaise, SPA[0] + .34, .05, SPA[1]), at(bowl, SPA[0] - .3, .05, SPA[1]), at(live.pool, SPA[0] - .3, .87, SPA[1]));
  const HR = .5, ring = tor(HR, .035, BRASS, {}, PI); ring.rotation.y = PI / 2; g.add(at(ring, SPA[0] - .3, 1.35, SPA[1]), [-1, 1].map(q => limb([SPA[0] - .3, .8, SPA[1] + q * HR], [SPA[0] - .3, 1.35, SPA[1] + q * HR], .035, BRASS)));
  live.fall = canvas(32, 256, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(255,255,255,${.5 + rnd() * .5})`; const Y = rnd() * h, L = 36 + rnd() * 70, X = rnd() * w; for (const d of [-h, 0]) x.fillRect(X, Y + d, 4 + rnd() * 6, L); } x.fillStyle = 'rgba(196,236,232,.5)'; x.fillRect(0, 0, w, h); }); live.fall.wrapS = live.fall.wrapT = T.RepeatWrapping;
  const fm = new T.MeshBasicMaterial({map: live.fall, transparent: true, depthWrite: false}); for (let i = 1; i < 10; i++) { const a = i * PI / 10, y = 1.35 + Math.sin(a) * HR - .03, h = y - .9; g.add(at(dyn(new T.Mesh(new T.CylinderGeometry(.013, .017, h, 6, 1, true), fm)), SPA[0] - .3, .9 + h / 2, SPA[1] + Math.cos(a) * HR * .82)); }
  // left wall: a walnut niche with towels, two brass lights
  g.add(at(G(box(.1, 1.5, 1.5, DARK, .03), [0, .72, 1.44].map(y => at(box(.4, .06, 1.5, WOOD, .02), .18, y, 0)), [-.75, .75].map(z => at(box(.4, 1.5, .06, WOOD, .02), .18, 0, z)), [0, 1].map(r => Array.from({length: 7 - r}, (_, i) => at((() => { const t = cyl(.09, .09, .3, ['#FFFDF9', '#C9D0B0', '#EBD5C0'][(i + r) % 3]); t.rotation.z = -PI / 2; return G(t); })(), .06, .15 + r * .158, -.54 + r * .09 + i * .18))), at(W.pot(.6, '#8A9A6B'), .2, .78, -.42), at(cyl(.1, .1, .3, CREAM), .2, .78, .02), at(cyl(.1, .1, .2, '#93A07A'), .2, .78, .3)), -3.95, 1.4, -1.2));
  const glow = canvas(256, 256, x => { const q = x.createRadialGradient(128, 128, 4, 128, 128, 128); q.addColorStop(0, '#FFE9B8CC'); q.addColorStop(.4, '#FFDF9C55'); q.addColorStop(1, '#FFDF9C00'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); });
  const gm = glowing(glow, {transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .5}); for (const z of [-.05, 1.95]) { const p = plane(1.7, 1.7, gm); p.rotation.y = PI / 2; g.add(at(p, -3.93, 2.3, z), limb([-3.95, 2.12, z], [-3.76, 2.12, z], .025, BRASS), at(cyl(.09, .06, .05, BRASS), -3.76, 2.11, z), at(sph(.15, '#FFE7B0', 1, 1, 1, {e: .75}), -3.76, 2.29, z)); }
  // warm stones: a low walnut drum with raked sand on it, and a steaming bowl beside it
  const sand = canvas(512, 512, x => { x.fillStyle = '#F2E7CF'; x.fillRect(0, 0, 512, 512); x.lineWidth = 4; for (let r = 40; r < 256; r += 17) { x.strokeStyle = r % 2 ? '#DCCBA6' : '#E2D3B2'; x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); } });
  g.add(at(G(cyl(.66, .62, .44, DARK, {}, 48), Array.from({length: 26}, (_, i) => at(cyl(.07, .07, .42, WOOD, {}, 8), Math.cos(i * PI / 13) * .63, .01, Math.sin(i * PI / 13) * .63)), at(cyl(.76, .76, .06, WOOD, {}, 48), 0, .43, 0), at(flat(tor(.74, .03, BRASS)), 0, .49, 0)), DISH[0], .05, DISH[1]), at(flat(disc(.71, lit(sand)), -PI / 2), DISH[0], TOP - .015, DISH[1]));
  live.pile = dyn(G()); g.add(live.pile); live.rest = dyn(G([[.44, .1, '#5A5653'], [.35, .085, '#6B6662'], [.26, .075, '#4E4B49']].map(([r, h, c], i) => at(pebble(r, h, c), [0, .03, -.02][i], [.09, .26, .41][i], 0, i)))); g.add(at(live.rest, DISH[0], TOP, DISH[1]));
  const hot = G(cyl(.36, .26, .3, STONE), at(flat(tor(.35, .035, BRASS)), 0, .3, 0), [[0, 0, .15], [.15, .1, .12], [-.15, .07, .13], [.02, -.17, .12]].map(([a, b, r], i) => at(pebble(r, .06, ['#5A5653', '#6B6662', ROCK, '#77716C'][i]), a, .3 + (i ? 0 : .05), b, i))); g.add(at(hot, 3.4, .05, .15));
  live.steam = [0, 1, 2].map(() => { const p = dyn(new T.Mesh(new T.SphereGeometry(.09, 12, 10), new T.MeshBasicMaterial({color: '#fff', transparent: true, opacity: 0, depthWrite: false}))); g.add(p); return p; });
  // green corners and three candles
  const leaf = (h, n, c) => G(cyl(.3, .22, .46, STONE), at(cyl(.27, .27, .02, '#5B4336'), 0, .45, 0), Array.from({length: n}, (_, i) => { const a = i * 2.4, r = .18 + (i % 3) * .13, y = h * (.62 + (i % 4) * .13); return [limb([0, .44, 0], [Math.cos(a) * r, y, Math.sin(a) * r], .014, '#6B7D50'), at((() => { const l = sph(.24, [c, '#7E9468', '#6E8558'][i % 3], .62, .14, 1.15); l.rotation.set(.5, PI / 2 - a, 0, 'YXZ'); return l; })(), Math.cos(a) * (r + .14), y, Math.sin(a) * (r + .14))]; }).flat());
  g.add(at(leaf(1.7, 11, '#8DA274'), -3.35, .05, -2.35), at(leaf(.95, 9, '#8DA274'), -3.4, .05, 2.4), at(box(.9, .05, .36, WOOD, .02), -1.35, .05, 2.55));
  live.flames = [[-1.62, .26], [-1.36, .4], [-1.1, .2]].map(([x, h]) => { g.add(at(cyl(.085, .085, h, CREAM), x, .1, 2.55)); const f = dyn(new T.Mesh(new T.SphereGeometry(.045, 10, 8), new T.MeshBasicMaterial({color: '#FFC65A', toneMapped: false}))); f.scale.set(.8, 1.7, .8); g.add(at(f, x, h + .18, 2.55)); return f; });
  // light: one lamp over the oil bar takes the color of the air
  live.lamp = new T.PointLight('#FFD79A', 5, 6, 1.5); live.lamp.position.set(BAR[0], 2.2, -1.7); g.add(live.lamp);
  // petals in the air
  const ps = new T.Shape(); ps.moveTo(0, -.09); ps.quadraticCurveTo(.075, .0, 0, .1); ps.quadraticCurveTo(-.075, .0, 0, -.09); const pg = new T.ShapeGeometry(ps, 6); live.pm = new T.MeshBasicMaterial({color: '#fff', side: T.DoubleSide, transparent: true, opacity: 0, toneMapped: false});
  live.petals = dyn(new T.InstancedMesh(pg, live.pm, 90)); live.petals.frustumCulled = false; live.petals.visible = false; g.add(live.petals); live.bits = Array.from({length: 90}, () => [rnd() * 7.6 - 3.8, rnd(), rnd() * 5.6 - 2.8, .09 + rnd() * .1, rnd() * 6.3, .8 + rnd() * .8]);
  g.userData.live = live; live.step = step.bind(null, live); return g;
}

// ---------- the air
const c3 = s => new T.Color(s), O = new T.Object3D();
export const setLights = (l, s, sun, sky) => { l.s = s; l.sun = sun; l.sky = sky; l.base = [sun.intensity, sky.intensity]; l.cur = {bg: c3(AIR[0].bg), sun: c3(AIR[0].sun), sky: c3(AIR[0].sky), w: c3('#fff'), k: 1, lamp: c3('#FFD79A'), o: 0}; paint(l); };
function paint(l) { const c = l.cur; if (!c) return; l.s.background.copy(c.bg); l.sun.color.copy(c.sun); l.sky.color.copy(c.sky); l.sun.intensity = l.base[0] * c.k; l.sky.intensity = l.base[1] * (.35 + .65 * c.k); l.view.color.copy(c.w); l.arch.color.copy(c.w); l.lamp.color.copy(c.lamp); l.lamp.intensity = 5 + 13 * (l.air ? 1 : 0) * c.o; l.pm.opacity = .95 * c.o; }
export const next = l => { l.air = (l.air + 1) % AIR.length; l.moving = 1; if (AIR[l.air].p) l.pm.color.set(AIR[l.air].p); return l.air; };
const tmp = c3('#fff');
function step(l, dt, calm) {
  l.t += dt; const t = l.t, A = AIR[l.air];
  if (l.moving && l.cur) { const c = l.cur, k = 1 - Math.exp(-(calm ? 40 : 2.6) * dt); for (const n of ['bg', 'sun', 'sky', 'w']) c[n].lerp(tmp.set(A[n]), k); c.lamp.lerp(tmp.set(A.c || '#FFD79A'), k); c.k += (A.k - c.k) * k; const o = A.p ? 1 : 0; c.o += (o - c.o) * k; l.moving += dt; if (l.moving > 5) l.moving = 0; paint(l); }
  l.bottles.forEach((b, i) => { const up = i === l.air - 1 ? .16 : 0; b.position.y += (1.06 + up - b.position.y) * (1 - Math.exp(-7 * dt)); if (!calm) b.rotation.y = up ? b.rotation.y + dt * .9 : b.rotation.y * (1 - Math.min(1, dt * 4)); });
  l.petals.visible = !calm && !l.st && l.cur?.o > .02; if (l.petals.visible) { l.bits.forEach(([x, y, z, v, a, s], i) => { const q = (y + 1 - (t * v / 1.6) % 1) % 1; O.position.set(x + Math.sin(t * .7 + a) * .28, .12 + q * 3.3, z + Math.cos(t * .5 + a) * .22); O.rotation.set(t * .9 * s + a, a + t * .5, Math.sin(t + a)); O.scale.setScalar(s * 1.15 * Math.min(1, q * 9, (1 - q) * 9)); O.updateMatrix(); l.petals.setMatrixAt(i, O.matrix); }); l.petals.instanceMatrix.needsUpdate = true; }
  l.mist.forEach((p, i) => { const q = (t * .28 + i / 5) % 1; p.material.opacity = calm ? 0 : .42 * Math.sin(q * PI) * (l.air ? 1 : .55); p.material.color.set(A.p || '#FFFFFF').lerp(tmp.set('#fff'), .35); p.position.set(BAR[0] + .98 + Math.sin(q * 5 + i) * .1, 1.55 + q * 1.1, -2.54 + q * .3); p.scale.setScalar(.45 + q * 1.5); });
  l.steam.forEach((p, i) => { const q = (t * .3 + i / 3) % 1; p.material.opacity = calm ? 0 : .3 * Math.sin(q * PI); p.position.set(3.4 + Math.sin(q * 4 + i) * .07, .5 + q * .7, .15); p.scale.setScalar(.5 + q * 1.2); });
  if (calm) return; l.fall.offset.y += dt * 1.5; l.pool.scale.setScalar(1 - .02 * (1 + Math.sin(t * 5))); l.flames.forEach((f, i) => { f.scale.y = 1.7 + Math.sin(t * 9 + i * 2) * .22 + Math.sin(t * 23 + i) * .12; f.scale.x = .8 + Math.sin(t * 7 + i) * .06; });
}

// ---------- stack the warm stones. Every stone stays where it lands, and the tower falls when its weight hangs over an edge
const MAX = 20, COL = ['#6B6662', '#8B857E', '#5F5A57', '#A39C93', '#77716C'];
const size = n => [Math.max(.21, .46 - n * .032), Math.max(.066, .1 - n * .004)];
const place = (m, x, y, z = 0) => m.position.set(DISH[0] + U[0] * x - U[1] * -z, y, DISH[1] + U[1] * x + U[0] * z);
export const best = () => store.get('stones', 0);
export function begin(l, me) { l.rest.visible = false; l.pile.clear(); l.st = {list: [], n: 0, y: TOP, t: 0, view: 0, over: 0, fall: null, note: 'Let go when it is over the middle.'}; const [r, h] = size(0); add(l, 0, r * 1.05, h); hang(l); me.position.set(DISH[0] - U[0] * 1.45 - .45, .05, DISH[1] - U[1] * 1.45 - .2); me.rotation.y = PI / 2 - .1; return l.st; }
const add = (l, x, r, h, m = pebble(r, h, COL[l.st.list.length % 5])) => { const s = l.st; place(m, x, s.y + h * .92); if (!m.parent) l.pile.add(dyn(m)); s.list.push({m, x, r, h, y: s.y + h * .92}); s.y += h * 1.84; };
function hang(l) { const s = l.st, n = s.list.length, [r, h] = size(n), m = pebble(r, h, COL[n % 5]); m.rotation.y = 0; l.pile.add(dyn(m)); s.hand = {m, r, h, t: n % 2 ? PI / 2 : -PI / 2, x: 0}; }
export function let_go(l) { const s = l.st; if (!s || s.over || !s.hand || s.fall) return false; s.fall = {...s.hand, v: 0, y: s.y + .62}; s.hand = null; return true; }
// returns 'land', 'good', 'top' or 'over' in the moment it happens
export function play(l, dt, calm) {
  const s = l.st; if (!s) return ''; dt = Math.min(dt, .05); s.t += dt; let ev = '';
  if (s.hand) { const h = s.hand, q = Math.min(1, s.n / 14); h.t += dt * (1.75 + q * 1.5); h.x = Math.sin(h.t) * (.8 - q * .1); place(h.m, h.x, s.y + .62 + (calm ? 0 : Math.sin(s.t * 3) * .015)); }
  if (s.fall) { const f = s.fall; f.v += 9 * dt; f.y -= f.v * dt; const to = s.y + f.h * .92; if (f.y > to) place(f.m, f.x, f.y);
    else { const under = s.list.at(-1), miss = Math.abs(f.x - under.x) > (under.r + f.r) * .62; s.fall = null; if (!miss) { const dead = Math.abs(f.x - under.x) < .045; add(l, dead ? under.x : f.x, f.r, f.h, f.m); s.n++; s.note = dead ? 'Right in the middle.' : s.n === 5 ? 'Five. Steady hands.' : s.n === 10 ? 'Ten. Are you doing this for a living?' : s.n === 15 ? 'Fifteen. Nobody breathe.' : Math.abs(f.x - under.x) > under.r * .5 ? 'Oh, that was close.' : 'It holds.'; ev = dead ? 'good' : 'land'; } else { s.list.push({m: f.m, x: f.x, r: f.r, h: f.h, y: to}); }
      // does it hold? the middle of everything above a stone has to stay on that stone
      let bad = miss ? s.list.length - 1 : 0; if (!miss) for (let i = s.list.length - 2; i >= 0 && !bad; i--) { let m = 0, c = 0; for (const p of s.list.slice(i + 1)) { const w = p.r * p.r * p.h; m += w; c += w * p.x; } if (Math.abs(c / m - s.list[i].x) > s.list[i].r * .62) bad = i + 1; }
      if (bad) { if (!miss) s.n--; const below = s.list[bad - 1], d = Math.sign(s.list[bad].x - below.x) || 1; s.down = s.list.splice(bad).map((p, i) => ({...p, d, vx: d * (.5 + i * .28), vy: .3, a: 0, z: 0})); s.over = .001; ev = 'over'; } else if (s.n >= MAX) { s.over = .001; ev = 'top'; } else hang(l); } }
  if (s.over) s.over += dt; for (const p of s.down || []) { p.vy -= 8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const f = (Math.abs(p.x) < .74 ? TOP : .05) + p.h; if (p.y < f) { p.y = f; p.vy = p.vy < -1 ? -p.vy * .3 : 0; p.vx *= .72; } p.a -= p.vx * dt * 3.2; place(p.m, p.x, p.y); p.m.rotation.set(0, -YAW * 0, Math.abs(p.vx) > .05 ? p.a : 0); }
  const v = Math.max(0, s.y - TOP - .3); s.view += (v - s.view) * (1 - Math.exp(-3 * dt));
  if (ev === 'over' || ev === 'top') { const b = best(), n = s.n; if (n > b) store.set('stones', n); s.note = ev === 'top' ? 'Twenty. You beat the room. Go lie down.' : n < 1 ? 'Down on the first one. Happens to everybody.' : n > b ? 'Down it goes. That is your best.' : `Down it goes. Your best is ${b}.`; }
  return ev;
}
export const drop = (l, me) => { l.st = null; l.pile.clear(); l.rest.visible = true; me.position.set(1.45, .05, 1.75); me.rotation.y = PI * .75; };
export const LOOK = {x: DISH[0], z: DISH[1], y: l => .95 + l.st.view};

// ---------- walking up to things. [x, z, distance, what]
export const SOLID = [[BED[0], BED[1], .98, 1.72], [BED[0], -1.8, .45], [BAR[0], BAR[1], 1.5, .72], [-2.35, SPA[1], 1.25, .72], [DISH[0], DISH[1], 1.0], [3.4, .15, .55], [-3.35, -2.35, .6], [-3.4, 2.4, .5], [-1.35, 2.6, .7, .4]];
export const SPOTS = [[BAR[0] - .2, -1.7, 1.2, 'oil'], [DISH[0] - .5, DISH[1] + .5, 1.3, 'stones'], [-1.2, -.9, .75, 'table'], [1.15, -.1, .6, 'table'], [-2.2, 1.95, .95, 'spa'], [-3.4, -.9, 1.0, 'towels']];
const show = id => () => hooks.detail(id);
export const about = (k, l) => { if (k === 'oil') { const a = AIR[l?.air || 0], b = AIR[((l?.air || 0) + 1) % AIR.length]; return [a.n || 'The oil bar', a.say || 'Four bottles. Open one and the whole room changes.', b.n ? `Open the ${b.n.toLowerCase()}` : 'Clear the air', () => { next(l); return 'oil'; }]; }
  return k === 'stones' ? ['The warm stones', best() ? `Your best tower is ${best()}. Can you beat it?` : 'How high can you stack them?', 'Stack the stones', () => hooks.stones()]
  : k === 'table' ? ['The massage table', 'How strong is strong, and how do I feel the next day?', 'See the card', show('deep')]
  : k === 'spa' ? ['The head spa', 'Warm water, scalp massage and how sleepy I get.', 'See the card', show('headspa')]
  : ['Aroma oil massage', 'Scent, slip and how the skin feels the next morning.', 'See the card', show('aroma')]; };
