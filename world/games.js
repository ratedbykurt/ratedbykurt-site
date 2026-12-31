// The game house, inside: five tables with a game on each, and the Moonlight Band on its cushion. Built when somebody walks in.
import {T, W, PI, at, box, cyl, sph, tor, limb, G, canvas, basic, lit, dyn, plane, disc, flat, PLUM, DEEP, LILAC, ROSE, BRASS, WOOD, DARK, CREAM, STONE} from './gparts.js';
import * as Stones from './stones.js';
import * as Sand from './sand.js';
import * as Pan from './handpan.js';
import * as Water from './water.js';
import * as Cuke from './cuke.js';
import * as Band from './band.js';
const STAND = [.15, .3]; let sd = 9; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;

export function games() {
  const g = G(), live = {}; sd = 9; const put = g.add.bind(g); g.add = (...k) => put(...k.flat(9));
  // floor: pale terrazzo with a big moon in it
  const floor = canvas(1536, 1152, (x, w, h) => { x.fillStyle = '#EDE3E6'; x.fillRect(0, 0, w, h); const C = ['#CBB4D6', '#E3C2CC', '#B9A2AD', '#FFFDF9', '#D9C3A0', '#A9899E']; for (let i = 0; i < 2600; i++) { x.fillStyle = C[rnd() * 6 | 0]; x.globalAlpha = .75; const a = rnd() * w, b = rnd() * h, r = 2 + rnd() * 7, q = rnd() * 3; x.beginPath(); x.moveTo(a + Math.cos(q) * r, b + Math.sin(q) * r); for (let k = 1; k < 5; k++) x.lineTo(a + Math.cos(q + k * 1.3) * r * (.6 + rnd() * .5), b + Math.sin(q + k * 1.3) * r * (.6 + rnd() * .5)); x.fill(); } x.globalAlpha = 1; x.strokeStyle = PLUM; x.lineWidth = 70; x.strokeRect(0, 0, w, h); x.strokeStyle = BRASS; x.lineWidth = 6; x.strokeRect(42, 42, w - 84, h - 84); });
  g.add(at(box(8.4, .3, 6.4, DEEP, .1), 0, -.32, 0), at(box(8, .04, 6, '#EDE3E6', .01), 0, 0, 0), at(flat(plane(8, 6, lit(floor)), -PI / 2), 0, .046, 0));
  // walls: soft lilac plaster above a plum panel, brass line, rounded cornice
  g.add(at(box(8.3, 3.5, .2, LILAC, .05), 0, 0, -3.1), at(box(.2, 3.5, 6.3, LILAC, .05), -4.1, 0, 0), at(box(8.4, .12, .32, PLUM, .04), 0, 3.48, -3.1), at(box(.32, .12, 6.4, PLUM, .04), -4.1, 3.48, 0), at(box(8, .95, .08, PLUM, .02), 0, .04, -2.97), at(box(.08, .95, 6, PLUM, .02), -3.97, .04, 0), at(box(8, .035, .12, BRASS, .01), 0, .99, -2.96), at(box(.12, .035, 6, BRASS, .01), -3.96, .99, 0));
  for (let i = 0; i < 9; i++) g.add(at(box(.76, .66, .03, '#7B5873', .02), -3.55 + i * .888, .18, -2.92)); for (let i = 0; i < 6; i++) g.add(at(box(.03, .66, .82, '#7B5873', .02), -3.92, .18, -2.5 + i * .96));
  // the moon wall: a big glowing moon with its phases around it
  const glow = canvas(256, 256, x => { const q = x.createRadialGradient(128, 128, 4, 128, 128, 128); q.addColorStop(0, '#FFE9B8CC'); q.addColorStop(.45, '#FFDF9C55'); q.addColorStop(1, '#FFDF9C00'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); }), add = o => basic(glow, {transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: o});
  const moon = canvas(256, 256, x => { x.fillStyle = '#FFEFC9'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.fillStyle = '#EED6A077'; for (const [a, b, r] of [[90, 90, 30], [160, 130, 22], [110, 170, 26], [180, 80, 14], [70, 140, 12], [150, 195, 13]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } });
  live.halo = plane(3.0, 3.0, add(.5)); g.add(at(live.halo, .55, 2.25, -2.95), at(disc(.62, basic(moon, {transparent: true})), .55, 2.25, -2.93), at(tor(.68, .03, BRASS), .55, 2.25, -2.95));
  for (let i = 1; i < 5; i++) for (const s of [-1, 1]) { const r = .17, k = 1 - i / 4.4, c = canvas(128, 128, x => { x.fillStyle = '#B9A0C6'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.fillStyle = '#FFEFC9'; x.beginPath(); x.arc(64, 64, 62, -PI / 2, PI / 2, s > 0); x.ellipse(64, 64, Math.abs(k * 2 - 1) * 62, 62, 0, PI / 2, -PI / 2, (k > .5) === (s > 0) ? s < 0 : s > 0); x.fill(); }); g.add(at(disc(r, basic(c, {transparent: true})), .55 + s * (.72 + i * .44), 2.25 - i * i * .025, -2.93)); }
  // left wall: a round window to the garden and a shelf with finished things
  const sky = canvas(512, 512, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#BFD9E8'); q.addColorStop(1, '#F7EAD9'); x.fillStyle = q; x.fillRect(0, 0, w, h); for (const [c, y, a] of [['#B9C6A5', 330, 40], ['#A3B38C', 380, 30], ['#8A9A6C', 430, 22]]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 40; i++) x.lineTo(i / 40 * w, y - Math.sin(i * .35 + y) * a); x.lineTo(w, h); x.fill(); } x.fillStyle = '#F4CFDC'; for (let i = 0; i < 60; i++) { x.beginPath(); x.arc(330 + (rnd() - .5) * 200, 270 + (rnd() - .5) * 130, 9 + rnd() * 14, 0, 7); x.fill(); } });
  const win = disc(.82, basic(sky)); win.rotation.y = PI / 2; const ring = tor(.86, .07, CREAM); ring.rotation.y = PI / 2; g.add(at(win, -3.97, 2.15, 1.25), at(ring, -3.96, 2.15, 1.25), at(box(.05, 1.7, .045, CREAM, .01), -3.94, 1.3, 1.25), at(box(.05, .045, 1.7, CREAM, .01), -3.94, 2.13, 1.25));
  g.add(at(G(box(.42, .06, 1.9, WOOD, .02), at(G([.13, .1, .07].map((r, i) => at(sph(r, ['#8B857E', '#A9A29A', '#6F6A64'][i], 1.25, .55, 1), 0, .06 + i * .1, 0))), .02, .05, -.65), at(W.lotus(.24), .02, .08, -.12), at(cyl(.1, .07, .22, '#8FB7C6'), .02, .06, .35), at(sph(.09, '#F4CFDC', 1, 1.2, 1), .02, .36, .35), at(cyl(.09, .09, .16, BRASS), .02, .06, .72)), -3.76, 1.75, -1.55));
  // the five games
  live.games = {sand: Sand.build(g), stones: Stones.build(g), pan: Pan.build(g), water: Water.build(g), cuke: Cuke.build(g)};
  // the band, on a cushion in the middle of the room
  g.add(at(G(cyl(1.02, 1.02, .03, ROSE, {}, 64), at(flat(tor(1.0, .02, BRASS)), 0, .025, 0), cyl(.34, .4, .1, CREAM, {}, 48), at(cyl(.2, .27, .5, PLUM, {}, 40), 0, .1, 0), at(cyl(.36, .3, .07, BRASS, {}, 48), 0, .6, 0), at(sph(.33, '#F6E7EE', 1, .34, 1), 0, .73, 0)), STAND[0], .045, STAND[1]));
  live.band = dyn(Band.model(3.1)); live.band.rotation.set(-.55, .5, 0); g.add(at(live.band, STAND[0], 1.06, STAND[1])); live.shine = plane(1.5, 1.5, add(.55)); g.add(at(live.shine, STAND[0], 1.06, STAND[1]));
  // green corners, a lamp over the tables
  g.add(at(W.pot(1.05, '#8FA07A'), -3.62, .05, -2.66), at(W.pot(.9, '#9DAA88'), -3.6, .05, 2.62));
  const l = new T.PointLight('#FFDDA0', 1.6, 6, 1.4); l.position.set(.55, 2.3, -2.2); g.add(l);
  let tm = 0; live.step = (dt, calm) => { tm += dt; const on = Band.worn(); live.band.visible = live.shine.visible = !on; if (!on) { live.band.position.y = 1.06 + (calm ? 0 : Math.sin(tm * 1.6) * .035); if (!calm) live.band.rotation.y = .5 + Math.sin(tm * .7) * .5; live.shine.material.opacity = .45 + Math.sin(tm * 1.6) * .12; } live.games.stones.air(dt, calm); live.games.pan.air(dt, calm); };
  g.userData.live = live; return g;
}
export const SOLID = [[Sand.TABLE[0], Sand.TABLE[1], 1.3, 1.0], [Pan.SEAT[0], Pan.SEAT[1] + .22, .98], [Pan.GONG[0], Pan.GONG[1], .95, .5], [Stones.DISH[0], Stones.DISH[1], .98], [3.45, .55, .5], [Cuke.TABLE[0], Cuke.TABLE[1], 1.12, .55], [Water.TABLE[0], Water.TABLE[1], 1.32, .92], [STAND[0], STAND[1], .5]];
export const SPOTS = [[Sand.TABLE[0] + .2, -.45, 1.0, 'sand'], [Pan.SEAT[0], -.6, .85, 'pan'], [Stones.DISH[0] - .5, Stones.DISH[1] + .5, 1.3, 'stones'], [Cuke.TABLE[0] - .55, Cuke.TABLE[1] + .85, .8, 'cuke'], [Water.TABLE[0] + 1.4, Water.TABLE[1] + .35, 1.0, 'water'], [STAND[0] + .1, STAND[1] + .65, .95, 'band']];
export const about = k => ({sand: Sand, pan: Pan, stones: Stones, water: Water, cuke: Cuke, band: Band})[k].about();
