// The Library, inside: lit walnut shelves with the real book covers, a fire under the TV, a round window. Built when somebody walks in.
import * as T from 'three';
import * as W from './world.js';
import {pop, paint as tint, esc} from './shops.js';
import {SHOPS} from './data.js';
const {G, at, box, cyl, sph, tor, limb, CHAIR, HEAD} = W, PI = Math.PI;
const GREEN = '#24483B', GREEN2 = '#2F5C4A', WALNUT = '#6B422B', DARK = '#4A2C1D', BRASS = '#D9AE62', CREAM = '#F6EBD6', LEATHER = '#B4663A', LEATHER2 = '#9C5530';
const X0 = .7;                                          // the middle of the fireplace and the TV
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const picture = src => new T.TextureLoader().load(src, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; });
const glow = (o = {}) => new T.MeshBasicMaterial({toneMapped: false, ...o}), add = {transparent: true, depthWrite: false, blending: T.AdditiveBlending};
const live1 = m => { m.userData.dyn = 1; return m; };
const plane = (w, h, m) => { const p = live1(new T.Mesh(new T.PlaneGeometry(w, h), m)); p.receiveShadow = !!m.isMeshLambertMaterial; return p; };
let sd = 9; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
const paper = {}, bx = (w, h, d, c) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d).translate(0, h / 2, 0), paper[c] ??= new T.MeshLambertMaterial({color: c})); m.castShadow = m.receiveShadow = true; return m; };
const SPINES = ['#7A2A2C', '#24483B', '#2B3A5C', '#EADBBE', '#A4622F', '#3A2A24', '#8E7440', '#5C6F5A', '#C9A878', '#5A2340'];

// one row of books, w wide and h high at most, with gold bands, small gaps and now and then a pile
function row(w, h) {
  const g = G(); let x = -w / 2 + .04;
  while (x < w / 2 - .1) {
    const r = rnd();
    if (r < .09 && x < w / 2 - .42) { let y = 0; for (let i = 0; i < 3; i++) { const t = .05 + rnd() * .03, L = .3 - i * .03; g.add(at(bx(L, t, .24, SPINES[rnd() * 10 | 0]), x + .17, y, 0)); y += t; } g.add(at(sph(.055, BRASS), x + .17, y + .05, .02)); x += .38; continue; }
    if (r < .13) { x += .1; continue; }
    const q = .055 + rnd() * .055, H = h * (.72 + rnd() * .24), c = SPINES[rnd() * 10 | 0]; if (x + q > w / 2 - .03) break;
    g.add(at(bx(q, H, .26, c), x + q / 2, 0, 0)); if (rnd() > .4) for (const k of [.16, .82]) g.add(at(bx(q + .004, .018, .264, '#D9AE62'), x + q / 2, H * k, 0)); x += q + .006;
  }
  return g;
}
// a built-in bookcase: closed doors below, lit rows above. rows = [[bottom, height, 'covers' or nothing]]
function bookcase(w, rows, live, D = .42) {
  const g = G(at(bx(w, 3.3, .05, DARK), 0, 0, -D + .03), at(box(w, .6, D, WALNUT, .02), 0, 0, -D / 2), at(box(w + .04, .06, D + .06, WALNUT, .02), 0, .6, -D / 2 + .02), at(box(w + .06, .14, D + .08, WALNUT, .03), 0, 3.28, -D / 2 + .02), at(box(w + .07, .03, D + .1, BRASS, .01), 0, 3.31, -D / 2 + .02));
  for (const s of [-1, 1]) g.add(at(box(.08, 2.72, D, WALNUT, .02), s * (w / 2 - .04), .6, -D / 2));
  const n = Math.max(2, Math.round(w / .62)), q = w / n; for (let i = 0; i < n; i++) { const X = -w / 2 + q * (i + .5); g.add(at(box(q - .06, .46, .03, '#7D5036', .015), X, .07, .005), at(box(q - .18, .32, .02, WALNUT, .01), X, .14, .02), at(sph(.022, BRASS), X + (i % 2 ? -1 : 1) * (q / 2 - .07), .32, .04)); }
  for (const [y, h, k] of rows) { const b = plane(w - .16, h, live.back); g.add(at(b, 0, y + h / 2, -D + .062), at(box(w - .1, .05, D - .02, WALNUT, .01), 0, y - .05, -D / 2), at(bx(w - .16, .014, .012, '#FFE9BC'), 0, y + h - .02, -.05)); if (k !== 'covers') g.add(at(row(w - .18, h), 0, y, -.2)); }
  return g;
}

export const BOOKS = SHOPS.Library.items.filter(i => i.tab === 'Books').slice(0, 8);
const LINES = {'b-protocols': 'Daily routines, written down like a manual.', 'b-why-we-sleep': 'What goes on while we are asleep.', 'b-sleep-solution': 'A sleep doctor on bad nights.', 'b-breath': 'A journalist looks into the way we breathe.', 'b-oxygen': 'All about breathing through the nose.', 'b-music': 'What music does in our heads.', 'b-outlive': 'The long game of getting older.', 'b-spark': 'What moving does for the brain.'};
const CX = -2.28, CW = 2.74, slot = i => new T.Vector3(CX - .93 + (i % 4) * .62, i < 4 ? 2.02 : 1.24, -2.72);

export function library() {
  const g = G(), live = {evening: false, k: 0, fly: null, left: [], tm: 0}; sd = 9;
  live.back = glow({color: '#E9B877'});
  // floor: oak chevrons with a brass line
  const floor = canvas(1536, 1152, (x, w, h) => { x.fillStyle = '#8A5A38'; x.fillRect(0, 0, w, h); const tones = ['#AE774B', '#A87247', '#B37D50', '#A46E45', '#B07A4D'], K = 96, B = 34; for (let a = 0; a < w / K; a++) for (let b = -4; b < h / B + 2; b++) { const X = a * K, Y = b * B, s = a % 2 ? 1 : -1, o = 48 * s; x.fillStyle = tones[rnd() * 5 | 0]; x.beginPath(); x.moveTo(X + 1, Y - o / 2); x.lineTo(X + K - 1, Y + o / 2); x.lineTo(X + K - 1, Y + o / 2 + B - 2); x.lineTo(X + 1, Y - o / 2 + B - 2); x.fill(); } x.strokeStyle = '#D9AE62'; x.lineWidth = 7; x.strokeRect(28, 28, w - 56, h - 56); });
  const fl = plane(8, 6, new T.MeshLambertMaterial({map: floor})); fl.rotation.x = -PI / 2; g.add(at(box(8.4, .3, 6.4, DARK, .1), 0, -.32, 0), at(box(8, .04, 6, WALNUT, .01), 0, 0, 0), at(fl, 0, .046, 0));
  // walls: deep green, a brass line on top
  g.add(at(box(8.3, 3.5, .2, GREEN, .05), 0, 0, -3.1), at(box(.2, 3.5, 6.3, GREEN, .05), -4.1, 0, 0), at(box(8.4, .12, .34, WALNUT, .04), 0, 3.5, -3.1), at(box(.34, .12, 6.4, WALNUT, .04), -4.1, 3.5, 0), at(box(8.42, .03, .36, BRASS, .01), 0, 3.52, -3.1), at(box(.36, .03, 6.42, BRASS, .01), -4.1, 3.52, 0));

  // the back wall: books to the ceiling on both sides
  const spines = [[.68, .5], [1.24, .5], [1.8, .46], [2.32, .44], [2.82, .42]];
  g.add(at(bookcase(CW, [[.68, .48], [1.22, .74, 'covers'], [2.0, .74, 'covers'], [2.8, .42]], live), CX, .05, -2.56), at(bookcase(1.6, spines, live), 3.17, .05, -2.56));
  // the real covers, facing you
  live.books = BOOKS.map((b, i) => { const m = glow({color: '#fff', map: picture(`img/${b.art}.webp`)}), o = G(bx(.42, .64, .05, '#EFE3CC'), at(plane(.43, .65, m), 0, .32, .027)); o.children[0].userData.dyn = 1; o.userData.dyn = 1; o.children[0].position.y = 0; o.position.copy(slot(i)); o.position.y += .05; o.rotation.x = -.07; o.userData.m = m; g.add(o); return o; });
  // the ladder on its brass rail
  { const x = 3.3, L = [], a = [2.02, -1.98], b = [2.86, -2.46]; for (const s of [-.24, .24]) L.push(limb([x + s, .1, a[1]], [x + s, b[0] + .1, b[1]], .035, LEATHER)); for (let i = 1; i < 8; i++) { const k = i / 8; L.push(limb([x - .24, .1 + k * (b[0]), a[1] + (b[1] - a[1]) * k], [x + .24, .1 + k * (b[0]), a[1] + (b[1] - a[1]) * k], .024, BRASS)); }
    for (const s of [-.24, .24]) L.push(at(sph(.055, BRASS), x + s, .1, a[1])); L.push(limb([2.42, 2.86, -2.45], [3.92, 2.86, -2.45], .022, BRASS)); g.add(...L); }

  // the chimney: marble fireplace with a fire in it, the TV above
  const marble = canvas(768, 512, (x, w, h) => { x.fillStyle = '#1F4035'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.globalAlpha = .12; x.fillStyle = rnd() > .5 ? '#3E7460' : '#12291F'; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 40 + rnd() * 120, 16 + rnd() * 50, rnd() * 3, 0, 7); x.fill(); } for (let i = 0; i < 26; i++) { x.globalAlpha = .25 + rnd() * .5; x.strokeStyle = i % 4 ? '#CFE3D2' : '#E3C27A'; x.lineWidth = .8 + rnd() * 2.6; let X = rnd() * w, Y = rnd() * h; x.beginPath(); x.moveTo(X, Y); for (let j = 0; j < 7; j++) { X += 20 + rnd() * 50; Y += rnd() * 70 - 30; x.lineTo(X, Y); } x.stroke(); } });
  const stone = new T.MeshLambertMaterial({map: marble}), slab = (w, h, d) => { const m = box(w, h, d, CREAM, .03); m.material = stone; return m; }, Z = -2.62;
  g.add(at(box(3.02, 3.45, .3, WALNUT, .02), X0, .05, -2.87)); for (let i = 0; i < 24; i++) g.add(at(cyl(.055, .055, 1.98, '#7A4D34', {}, 8), X0 - 1.44 + i * .125, 1.42, -2.72));
  g.add(at(slab(.42, 1.2, .3), X0 - .92, .05, Z), at(slab(.42, 1.2, .3), X0 + .92, .05, Z), at(slab(2.26, .34, .3), X0, .93, Z), at(box(2.5, .09, .46, CREAM, .03), X0, 1.26, Z), at(box(2.34, .03, .4, BRASS, .01), X0, 1.235, Z), at(slab(2.5, .07, .8), X0, .05, -2.42), at(box(1.44, .82, .04, '#1B1210', .01), X0, .1, -2.7));
  for (const s of [-1, 1]) g.add(at(box(.04, .82, .05, BRASS, .01), X0 + s * .7, .1, -2.47)); g.add(at(box(1.44, .04, .05, BRASS, .01), X0, .9, -2.47));
  const log = (x, y, z, r, L = .8) => { const l = cyl(.075, .075, L, '#5A3A28', {}, 14); l.rotation.set(0, r, PI / 2, 'YXZ'); return at(G(at(l, L / 2, 0, 0)), x, y, z); };
  g.add(log(X0, .22, -2.56, .1), log(X0 + .02, .22, -2.45, -.12), log(X0, .34, -2.5, .3, .66));
  const drop = c => { const s = [[0, 0], [.09, .04], [.13, .13], [.105, .25], [.05, .38], [.012, .5], [0, .54]].map(p => new T.Vector2(...p)); return live1(new T.Mesh(new T.LatheGeometry(new T.SplineCurve(s).getPoints(18), 16), glow({color: c}))); };
  live.fire = [[-.34, .85, '#F07A2B'], [-.12, 1.15, '#F58A30'], [.13, 1.22, '#F07A2B'], [.34, .8, '#F58A30'], [-.2, .72, '#FFC24F'], [.02, .85, '#FFD267'], [.22, .7, '#FFC24F']].map(([x, h, c], i) => { const f = drop(c); f.userData.h = h; g.add(at(f, X0 + x, .24, i < 4 ? -2.52 : -2.43)); return f; });
  const soft = canvas(256, 256, x => { const q = x.createRadialGradient(128, 128, 4, 128, 128, 128); q.addColorStop(0, '#FFFFFFCC'); q.addColorStop(.45, '#FFFFFF4D'); q.addColorStop(1, '#FFFFFF00'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); });
  live.halo = glow({...add, map: soft, color: '#FF8A3C'}); g.add(at(plane(2.0, 1.4, live.halo), X0, .5, -2.4)); live.pool = glow({...add, map: soft, color: '#FF9A4A'}); { const p = plane(4.4, 3.4, live.pool); p.rotation.x = -PI / 2; g.add(at(p, X0, .1, -1.2)); }
  live.hearth = new T.PointLight('#FF8A3C', 0, 8, 1.4); live.hearth.position.set(X0, .75, -1.75); g.add(live.hearth);
  // the TV, in a thin brass frame
  live.tv = glow({map: picture('img/yt-nwsQdjazSBw.webp')}); g.add(at(box(2.74, 1.64, .06, BRASS, .03), X0, 1.56, -2.67), at(box(2.68, 1.58, .08, '#17120F', .03), X0, 1.59, -2.665), at(plane(2.54, 1.43, live.tv), X0, 2.38, -2.618));
  // on the mantel
  g.add(at(cyl(.045, .06, .16, BRASS), X0 - 1.02, 1.35, Z), at(cyl(.032, .032, .26, CREAM), X0 - 1.02, 1.51, Z), at(cyl(.045, .06, .1, BRASS), X0 - .84, 1.35, Z), at(cyl(.032, .032, .2, CREAM), X0 - .84, 1.45, Z), at(G(cyl(.09, .07, .16, '#2F5C4A'), at(sph(.13, '#8FA07A', 1, .9, 1), 0, .24, 0)), X0 + 1.0, 1.35, Z)); live.wicks = [[-1.02, 1.81], [-.84, 1.69]].map(([x, y]) => { const f = drop('#FFD27A'); f.scale.setScalar(.2); g.add(at(f, X0 + x, y - .02, Z)); return f; });

  // the left wall: a round window with a seat in it, books on both sides
  const V = (draw) => canvas(768, 768, draw);
  const hills = (x, w, h, L) => { for (const [c, y, a, k, o] of L) { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 64; i++) { const u = i / 64; x.lineTo(u * w, y - Math.sin(u * PI * k + o) * a - Math.sin(u * 17 * k) * 4); } x.lineTo(w, h); x.fill(); } };
  const trees = (x, w, h, c) => { x.fillStyle = c; for (let i = 0; i < 17; i++) { const X = i * 48 + rnd() * 20, H = 90 + rnd() * 120; for (let j = 0; j < 4; j++) { const y = h - 40 - H + j * H * .24, q = 16 + j * 11; x.beginPath(); x.moveTo(X, y); x.lineTo(X - q, y + H * .4); x.lineTo(X + q, y + H * .4); x.fill(); } x.fillRect(X - 4, h - 60, 8, 60); } };
  const day = V((x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#9CC4D2'); q.addColorStop(.6, '#F3E6C4'); q.addColorStop(1, '#F6DDA8'); x.fillStyle = q; x.fillRect(0, 0, w, h); x.fillStyle = '#FFF9E3'; x.beginPath(); x.arc(500, 230, 56, 0, 7); x.fill(); hills(x, w, h, [['#B9CDB6', 430, 60, 1.6, .3], ['#8FAE92', 510, 50, 2.3, 1.8], ['#6B9074', 590, 36, 3, .6]]); trees(x, w, h, '#3F6B52'); });
  const night = V((x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#152247'); q.addColorStop(1, '#4A5C8E'); x.fillStyle = q; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.globalAlpha = .4 + rnd() * .6; x.fillStyle = '#FFF6DC'; x.beginPath(); x.arc(rnd() * w, rnd() * 420, 1 + rnd() * 2.6, 0, 7); x.fill(); } x.globalAlpha = 1; x.fillStyle = '#FFF0C8'; x.beginPath(); x.arc(500, 230, 60, 0, 7); x.fill(); x.fillStyle = '#EBD6A077'; for (const [a, b, r] of [[480, 215, 14], [520, 250, 11], [512, 205, 8]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } hills(x, w, h, [['#2F4372', 430, 60, 1.6, .3], ['#25375F', 510, 50, 2.3, 1.8], ['#1C2C4C', 590, 36, 3, .6]]); trees(x, w, h, '#121F33'); });
  const wz = .2, wy = 2.05, R = .98, disc = m => { const d = live1(new T.Mesh(new T.CircleGeometry(R, 56), m)); d.rotation.y = PI / 2; return d; }; live.dayM = glow({map: day}); live.nightM = glow({map: night, transparent: true, opacity: 0}); g.add(at(disc(live.dayM), -3.96, wy, wz), at(disc(live.nightM), -3.95, wy, wz));
  for (const [r, t, c] of [[R + .06, .1, WALNUT], [R + .17, .025, BRASS], [R - .03, .022, BRASS]]) { const o = tor(r, t, c); o.rotation.y = PI / 2; g.add(at(o, -3.94, wy, wz)); }
  g.add(at(box(.05, R * 2, .04, WALNUT, .01), -3.93, wy - R, wz), at(box(.05, .04, R * 2, WALNUT, .01), -3.93, wy - .02, wz));
  g.add(at(box(.66, .46, 2.5, WALNUT, .03), -3.66, .05, wz), at(box(.7, .04, 2.54, BRASS, .01), -3.66, .5, wz), at(box(.66, .18, 2.44, GREEN2, .08), -3.66, .53, wz)); for (const z of [-.8, 0, .8]) g.add(at(box(.03, .3, .7, '#7D5036', .015), -3.33, .13, wz + z));
  const cush = (c, z, r, s = .52) => { const p = box(s, s, .18, c, .09); p.rotation.set(-.28, 0, r); return at(G(p), -3.78, .7, z, PI / 2); }; g.add(cush('#D9A24A', wz + .82, .06), cush(CREAM, wz + .42, -.1, .44), cush('#8E3B34', wz - .85, -.05));
  const side = (w, z) => { const b = bookcase(w, spines, live, .36); b.rotation.y = PI / 2; return at(b, -3.62, .05, z); }; g.add(side(1.36, -1.82), side(1.36, 2.24));

  // the leather armchair on its rug
  const rug = canvas(1024, 768, (x, w, h) => { x.fillStyle = '#2B5345'; x.fillRect(0, 0, w, h); for (const [i, l, c] of [[26, 12, '#E3C27A'], [52, 4, '#E3C27A'], [120, 5, '#E3C27A']]) { x.strokeStyle = c; x.lineWidth = l; x.strokeRect(i, i, w - 2 * i, h - 2 * i); } x.fillStyle = '#E9D6AC'; const leaf = (X, Y, a, s = 1) => { x.save(); x.translate(X, Y); x.rotate(a); x.beginPath(); x.ellipse(0, -14 * s, 5 * s, 14 * s, 0, 0, 7); x.fill(); x.restore(); }; for (let X = 86; X < w - 60; X += 42.6) for (const Y of [86, h - 86]) { leaf(X, Y + 10, .7); leaf(X, Y + 10, -.7); } for (let Y = 128; Y < h - 100; Y += 42.6) for (const X of [86, w - 86]) { leaf(X, Y + 10, .7); leaf(X, Y + 10, -.7); } });
  const rp = plane(3.7, 2.7, new T.MeshLambertMaterial({map: rug})); rp.rotation.x = -PI / 2; g.add(at(box(3.76, .03, 2.76, '#D9BE86', .01), .3, .045, .85), at(rp, .3, .079, .85));
  const roll = s => { const c = cyl(.17, .17, 1.12, LEATHER, {}, 24); c.rotation.x = PI / 2; return at(G(c, at(cyl(.12, .12, .02, BRASS), 0, 0, 1.12)), s * .68, .72, -.52); }; roll(1);
  const chair = G(at(box(1.3, .3, 1.15, LEATHER2, .08), 0, .12, .02), at(box(1.02, .2, 1.0, LEATHER, .09), 0, .38, .08), at(box(1.4, 1.22, .28, LEATHER, .13), 0, .22, -.52), at(box(.28, .62, 1.14, LEATHER2, .08), -.68, .12, .04), at(box(.28, .62, 1.14, LEATHER2, .08), .68, .12, .04), roll(-1), roll(1), [-1, 1].map(s => at(box(.16, .72, .42, LEATHER, .08), s * .66, .74, -.36)), [[-.56, .5], [.56, .5], [-.56, -.52], [.56, -.52]].map(([x, z]) => at(cyl(.05, .035, .14, DARK), x, 0, z)),
    [0, 1, 2].flatMap(r => Array.from({length: 5 - r % 2}, (_, i) => at(sph(.024, BRASS, 1, 1, .5), (i - (4 - r % 2) / 2) * .26, .58 + r * .28, -.665))), Array.from({length: 12}, (_, i) => at(sph(.017, BRASS), -.605 + i * .11, .3, -.665)));
  chair.children.filter(o => o.isGroup).forEach(o => o.children[1] && (o.children[1].rotation.x = PI / 2)); g.add(at(chair, CHAIR[0], .08, CHAIR[1], CHAIR[2]));
  // the headphones on a small marble table
  const ph = G(at(tor(.24, .035, CREAM, {}, PI), 0, .12, 0), at(tor(.245, .018, BRASS, {}, PI), 0, .15, 0), [-1, 1].map(s => { const c = cyl(.125, .125, .1, LEATHER), b = cyl(.08, .08, .115, BRASS); c.rotation.z = b.rotation.z = -s * PI / 2; return at(G(c, b), s * .2, .08, 0); })); ph.userData.dyn = 1; ph.name = 'phones';
  g.add(at(ph, HEAD[0], .62, HEAD[1]), at(G(cyl(.24, .26, .04, BRASS), cyl(.04, .04, .44, BRASS), at(cyl(.38, .38, .05, CREAM), 0, .43, 0), at(cyl(.385, .385, .02, BRASS), 0, .42, 0)), HEAD[0], .05, HEAD[1]));
  // a reading lamp, a green corner, a pile next to the chair
  live.shade = new T.MeshLambertMaterial({color: '#FFE9BF', emissive: '#FFC777', emissiveIntensity: .25}); const sh = live1(cyl(.17, .33, .34, CREAM)); sh.material = live.shade; g.add(at(G(cyl(.22, .24, .05, BRASS), cyl(.025, .025, 1.75, BRASS)), LAMP[0], .05, LAMP[1]), at(sh, LAMP[0], 1.7, LAMP[1])); live.lamp = new T.PointLight('#FFB765', 0, 6, 1.5); live.lamp.position.set(LAMP[0] + .3, 1.7, LAMP[1]); g.add(live.lamp);
  g.add(at(G([['#7A2A2C', .5, .05], ['#EADBBE', .46, -.12], ['#2B3A5C', .42, .2], ['#A4622F', .38, 0]].map(([c, s, r], i) => at(G(box(s, .085, s * .74, c, .015), at(box(s - .03, .055, s * .74 + .004, '#F7EDD8', .005), .02, .015, 0)), 0, i * .087, 0, r))), 1.68, .08, 1.25), at(G(cyl(.075, .06, .11, CREAM), at(cyl(.062, .062, .01, '#7A4A2C'), 0, .1, 0)), 1.66, .43, 1.25));
  const leafy = G(cyl(.3, .22, .46, GREEN2), at(cyl(.305, .305, .03, BRASS), 0, .42, 0), [[0, 1.0, 0, .36], [-.28, .82, .12, .27], [.3, .86, 0, .29], [.06, .72, .28, .24], [0, 1.3, -.04, .24]].map(([a, b, c, r], i) => at(sph(r, i % 2 ? '#7F9468' : '#6D8459', 1, .85, 1), a, b, c))); g.add(at(leafy, 3.4, .05, 2.3));
  live.shelf = new T.PointLight('#FFC27A', 2, 5, 1.5); live.shelf.position.set(CX, 2.2, -1.7); g.add(live.shelf);
  live.step = step.bind(null, live); live.reset = () => { live.fly = null; live.books.forEach((b, i) => home(b, i)); }; g.userData.live = live; return g;
}
const LAMP = [-2.95, 1.75];
const home = (b, i) => { b.position.copy(slot(i)); b.position.y += .05; b.rotation.set(-.07, 0, 0); b.scale.setScalar(1); };

// ---------- day and evening
const C = c => new T.Color(c), DAY = C('#F8EFD3'), DUSK = C('#2A211C'), warm = C('#FFB27A'), blue = C('#8E9CC8'), LIT = C('#E9B877'), LIT2 = C('#FFC878');
const hour = () => { const q = new URLSearchParams(location.search).get('hour'), d = new Date(); return q !== null && isFinite(+q) ? +q : d.getHours() + d.getMinutes() / 60; };
// after dark in your own town it is evening in here too
export const setLights = (l, s, sun, sky) => { l.s = s; l.sun = sun; l.sky = sky; l.base = [sun.intensity, sky.intensity, sun.color.clone(), sky.color.clone()]; const h = hour(); l.evening = h >= 19 || h < 6; l.k = l.evening ? 1 : 0; paint(l); };
function paint(l) { const k = l.k; l.s.background.copy(DAY).lerp(DUSK, k); l.sun.intensity = l.base[0] * (1 - .8 * k); l.sky.intensity = l.base[1] * (1 - .52 * k); l.sun.color.copy(l.base[2]).lerp(blue, k); l.sky.color.copy(l.base[3]).lerp(warm, k * .55); l.back.color.copy(LIT).lerp(LIT2, k); l.nightM.opacity = k; l.halo.opacity = .3 + .35 * k; l.pool.opacity = .1 + .28 * k; l.shelf.intensity = 2 + 5 * k; l.lamp.intensity = 7 * k; l.shade.emissiveIntensity = .25 + .75 * k; for (const b of l.books) b.userData.m.color.setScalar(.94 - .06 * k); }
function step(l, dt, calm) {
  l.tm += dt; const t = l.tm, to = l.evening ? 1 : 0; if (l.k !== to) { l.k += (to - l.k) * (1 - Math.exp(-(calm ? 40 : 2.2) * dt)); if (Math.abs(l.k - to) < .004) l.k = to; paint(l); }
  l.fire.forEach((f, i) => { const w = calm ? 0 : Math.sin(t * (5 + i * .9) + i * 2) * .13 + Math.sin(t * (11 + i) + i) * .06; f.scale.set(1.15 - w * .4, f.userData.h * (1 + w), 1.15 - w * .4); f.rotation.z = calm ? 0 : Math.sin(t * 2.6 + i * 1.7) * .09; });
  const fl = calm ? 0 : Math.sin(t * 9) * .06 + Math.sin(t * 17 + 1) * .04; l.hearth.intensity = (4 + 8 * l.k) * (1 + fl); l.wicks.forEach((f, i) => f.scale.y = .2 * (1 + (calm ? 0 : Math.sin(t * 8 + i) * .12)));
  if (l.fly) glide(l, dt, calm);
}

// ---------- a book picks you: it leaves the shelf, turns once in the air and opens its card
export function choose(l, me) { if (l.fly) return; if (!l.left.length) l.left = BOOKS.map((_, i) => i).filter(i => i !== l.last); const i = l.left.splice(Math.random() * l.left.length | 0, 1)[0]; l.last = i; l.fly = {i, t: 0, a: l.books[i].position.clone(), b: new T.Vector3(me.position.x + .25, 2.35, me.position.z + .35)}; }
function glide(l, dt, calm) {
  const f = l.fly, b = l.books[f.i]; f.t += calm ? 1 : dt; const out = Math.min(1, f.t / .35), k = Math.max(0, Math.min(1, (f.t - .3) / .95)), e = k * k * (3 - 2 * k);
  b.position.lerpVectors(f.a, f.b, e); b.position.z += (1 - e) * out * .4; b.position.y += Math.sin(e * PI) * .35; b.rotation.set(-.07 - .2 * e, e * (PI * 2 + .5), 0); b.scale.setScalar(1 + .75 * e);
  if (f.t > 1.75) { l.fly = null; card(l, f.i); }
}
function card(l, i) {
  const b = BOOKS[i], again = () => { document.querySelector('#dlg [data-close]').click(); choose(l, {position: new T.Vector3(CX + .3, 0, -1.7)}); }; tint(SHOPS.Library);
  pop(`<div class="bk"><img src="img/${b.art}.webp" alt="Cover of ${esc(b.name)}"><div><p>This one picked you.</p><h2>${esc(b.name)}</h2><p><b>${esc(b.why)}</b></p><p>${LINES[b.art] || ''}</p></div><div class="acts"><a class="btn" href="${esc(b.url)}" target="_blank" rel="noopener">Find it ↗</a><button class="lt" id="bkn">Another book</button></div></div>`, 1);
  document.getElementById('bkn').onclick = again; home(l.books[i], i);
}

// ---------- walking up to things. solid = [x, z, radius] or [x, z, half width, half depth]
export const SOLID = [[0, -3, 4.2, .78], [X0, -2.6, 1.3, .72], [3.3, -2.1, .42, .4], [-3.75, .2, .8, 3.2], [LAMP[0], LAMP[1], .38], [CHAIR[0], CHAIR[1], .98], [HEAD[0], HEAD[1], .55], [1.68, 1.25, .42], [3.4, 2.3, .5]];
export const SPOTS = [[HEAD[0], HEAD[1], 1.25, 'phones'], [CX + .1, -1.75, 1.2, 'books'], [X0, -1.6, 1.1, 'fire'], [CHAIR[0], CHAIR[1], 1.5, 'chair']];
export const about = (k, l) => k === 'phones' ? ['The headphones', 'Take them, sit down and pick a podcast.', 'Listen to a podcast'] : k === 'chair' ? ['The armchair', 'It faces the TV. Sit down and pick one of my videos.', 'Watch a video']
  : k === 'books' ? ['The bookshelf', 'Can’t decide? Let a book pick you.', 'Pick one for me'] : l?.evening ? ['The fireplace', 'Stay as long as you like.', 'Back to daytime'] : ['The fireplace', 'Turn the lights down and listen to the fire.', 'Make it evening'];
