// The Travel Agency, inside. Built when somebody walks in.
import * as T from 'three';
import * as W from './world.js';
import {PLACES, LANDS} from './travel-data.js';
const {G, at, box, cyl, sph, tor, limb, pot} = W, PI = Math.PI;
const TEAL = '#1D5157', DARK = '#153F45', BRASS = '#D9AE62', MARBLE = '#F3ECE0', WOOD = '#7A5238', CREAM = '#FFF9EE';
export const GLOBE = [2.55, 1.42, -1.5], CITIES = [['New York', 'America/New_York'], ['London', 'Europe/London'], ['Bangkok', 'Asia/Bangkok'], ['Sydney', 'Australia/Sydney']];
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return {t, x, c, w, h}; };
const face = (w, h, map, o = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), o.lit ? new T.MeshLambertMaterial({map, transparent: !!o.a}) : new T.MeshBasicMaterial({map, transparent: !!o.a, toneMapped: false})); m.receiveShadow = !!o.lit; m.userData.dyn = 1; return m; };
const spot = c => { const l = PLACES.filter(p => p.c === c); return [l.reduce((a, p) => a + p.ll[0], 0) / l.length, l.reduce((a, p) => a + p.ll[1], 0) / l.length]; };
export const pins = Object.fromEntries(Object.keys(LANDS).map(c => [c, spot(c)]));

export function agency() {
  const g = G(), live = {};
  // floor: marble with a brass compass
  const floor = canvas(1024, 768, (x, w, h) => { x.fillStyle = MARBLE; x.fillRect(0, 0, w, h); x.strokeStyle = '#E4D8C5'; x.lineWidth = 3; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, h); x.stroke(); } for (let i = 0; i <= 6; i++) { x.beginPath(); x.moveTo(0, i * 128); x.lineTo(w, i * 128); x.stroke(); }
    x.globalAlpha = .35; x.strokeStyle = '#CDBFA8'; x.lineWidth = 2; for (let i = 0; i < 26; i++) { let a = (i * 397) % w, b = (i * 211) % h; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 5; k++) x.lineTo(a += 14 + (i * k * 7) % 30, b += ((i + k) % 3 - 1) * 16); x.stroke(); } x.globalAlpha = 1;
    x.strokeStyle = '#B98A3E'; x.lineWidth = 7; x.strokeRect(26, 26, w - 52, h - 52); x.translate(560, 545); x.lineWidth = 5; for (const r of [150, 132]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
    for (let i = 0; i < 8; i++) { const L = i % 2 ? 84 : 146; for (const [s, c] of [[1, '#1D5157'], [-1, '#D9AE62']]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -L); x.lineTo(s * 20, -26); x.fill(); } x.rotate(PI / 4); } });
  g.add(at(box(8.4, .3, 6.4, '#B98A3E', .1), 0, -.32, 0)); const fl = face(8, 6, floor.t, {lit: 1}); fl.rotation.x = -PI / 2; fl.position.y = .045; g.add(fl);
  // walls: deep teal panels, brass lines
  g.add(at(box(8.3, 3.5, .2, TEAL, .05), 0, 0, -3.1), at(box(.2, 3.5, 6.3, TEAL, .05), -4.1, 0, 0), at(box(8.4, .1, .3, BRASS, .03), 0, 3.5, -3.1), at(box(.3, .1, 6.4, BRASS, .03), -4.1, 3.5, 0), at(box(8, .34, .08, WOOD, .02), 0, .04, -2.98), at(box(.08, .34, 6, WOOD, .02), -3.98, .04, 0), at(box(8, .035, .1, BRASS, .01), 0, .38, -2.98), at(box(.1, .035, 6, BRASS, .01), -3.98, .38, 0));
  // the world, lit from behind
  const map = canvas(1440, 640, (x, w, h) => { x.fillStyle = DARK; x.fillRect(0, 0, w, h); }); const MW = 4.5, MH = 2;
  live.map = map; g.add(at(box(MW + .16, MH + .16, .06, BRASS, .03), .45, 1.0, -2.98), at(face(MW, MH, map.t), .45, 2.08, -2.935));
  // four clocks with the real time
  live.clocks = CITIES.map(([n, z], i) => { const c = canvas(256, 300, () => {}), X = -3.35 + (i % 2) * .82, Y = 2.55 - (i >> 1) * 1.08; const m = face(.7, .82, c.t, {a: 1}); g.add(at(m, X, Y, -2.96)); return {...c, n, z, last: -1}; });
  // three airplane windows with real places outside
  live.wins = [2.15, 1.15, .15].map((z, i) => { const f = new T.Shape(), r = .3, w = .36, h = .52; f.moveTo(-w + r, -h); f.lineTo(w - r, -h); f.quadraticCurveTo(w, -h, w, -h + r); f.lineTo(w, h - r); f.quadraticCurveTo(w, h, w - r, h); f.lineTo(-w + r, h); f.quadraticCurveTo(-w, h, -w, h - r); f.lineTo(-w, -h + r); f.quadraticCurveTo(-w, -h, -w + r, -h);
    const geo = new T.ShapeGeometry(f, 16), p = geo.attributes.position, uv = geo.attributes.uv; for (let k = 0; k < p.count; k++) uv.setXY(k, p.getX(k) / 1.4 + .5, p.getY(k) / 1.05 + .5);
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({color: '#BFE0E4', toneMapped: false})); m.userData.dyn = 1; m.rotation.y = PI / 2; m.position.set(-3.86, 1.95, z); const rim = W.ext(f, .1, CREAM, {b: .05}); rim.scale.set(1.16, 1.12, 1); rim.rotation.y = PI / 2; rim.position.set(-4.02, 1.95, z); g.add(rim, m); return m; });
  // first class: two cream seats by the windows
  const seat = () => G(at(box(.95, .34, .9, CREAM, .13), 0, .3, 0), at(box(.24, 1.2, .9, CREAM, .12), -.42, .36, 0), at(box(.26, .3, .6, '#E9C4B4', .1), -.4, 1.28, 0), at(box(.9, .62, .16, WOOD, .06), .02, .05, -.5), at(box(.9, .62, .16, WOOD, .06), .02, .05, .5), at(box(.92, .04, .18, BRASS, .02), .02, .66, -.5), at(box(.92, .04, .18, BRASS, .02), .02, .66, .5));
  g.add(at(seat(), -3.0, .05, 1.75, -.0), at(seat(), -3.0, .05, .45, 0), at(cyl(.24, .24, .05, MARBLE), -2.05, .6, 1.12), at(cyl(.035, .035, .56, BRASS), -2.05, .05, 1.12), at(cyl(.18, .2, .04, BRASS), -2.05, .05, 1.12), at(cyl(.05, .035, .17, '#CFE6E4', {a: .8}), -2.0, .65, 1.05), at(cyl(.06, .05, .09, CREAM), -2.12, .65, 1.2));
  // the desk: walnut, brass and marble
  const curve = (r, h, c, y, w = 0) => { const s = new T.Shape(); s.absellipse(0, 0, 1.6 + r, .62 + r, 0, PI, false); s.lineTo(-1.6 - r, -.32); s.lineTo(1.6 + r, -.32); const m = W.ext(s, h, c); m.rotation.x = PI / 2; m.position.y = y + h; return m; };
  g.add(at(G(curve(0, .86, WOOD, 0), curve(.02, .04, BRASS, .1), curve(.02, .04, BRASS, .74), curve(.09, .09, MARBLE, .88), Array.from({length: 13}, (_, i) => { const a = PI * (i + .5) / 13; return at(box(.035, .6, .035, BRASS, .01), Math.cos(a) * 1.61, .14, Math.sin(a) * .63); })), 0, .05, -.62));
  g.add(at(G(cyl(.09, .1, .05, BRASS), at(sph(.09, BRASS, 1, .75, 1), 0, .07, 0), at(cyl(.015, .015, .04, BRASS), 0, .13, 0)), -.95, 1.02, -.35), at(G(cyl(.11, .13, .04, BRASS), limb([0, .03, 0], [0, .42, 0], .018, BRASS), at(cyl(.09, .17, .17, '#F7DFA8', {e: .7}), 0, .42, 0)), 1.18, 1.02, -.62), at(box(.42, .03, .3, '#FFFDF9', .01), .28, 1.02, -.32, .15), at(box(.16, .035, .22, '#8C2F45', .01), -.32, 1.02, -.3, -.3), at(box(.16, .035, .22, TEAL, .01), -.28, 1.055, -.3, .1));
  g.add(at(G(cyl(.09, .07, .22, '#CFE6E4', {a: .7}), [0, 1, 2, 3, 4].map(i => G(limb([0, .15, 0], [Math.cos(i * 1.3) * .13, .42, Math.sin(i * 1.3) * .13], .01, '#6E8B5E'), at(sph(.07, i % 2 ? '#F4CFDC' : '#FFFDF9'), Math.cos(i * 1.3) * .14, .45, Math.sin(i * 1.3) * .14)))), -1.42, 1.02, -.72));
  // globe stand (the ball itself turns, see below)
  const [gx, gy, gz] = GLOBE; const ring = tor(.82, .03, BRASS); ring.rotation.y = .5; g.add(at(cyl(.42, .5, .1, WOOD), gx, .05, gz), at(cyl(.06, .1, .5, BRASS), gx, .14, gz), at(ring, gx, gy, gz), at(cyl(.12, .06, .06, BRASS), gx, .6, gz));
  const ball = new T.Mesh(new T.SphereGeometry(.72, 48, 32), new T.MeshLambertMaterial({color: '#fff'})); ball.castShadow = true; const tilt = new T.Group(); tilt.userData.dyn = 1; tilt.position.set(gx, gy, gz); tilt.add(ball); g.add(tilt); live.ball = ball; live.tilt = tilt;
  live.pins = {}; for (const [c, [la, lo]] of Object.entries(pins)) { const p = (lo + 180) / 180 * PI, t = (90 - la) / 180 * PI, m = new T.Mesh(new T.SphereGeometry(.026, 12, 8), new T.MeshBasicMaterial({color: '#E8679F', toneMapped: false})); m.position.set(-Math.cos(p) * Math.sin(t), Math.cos(t), Math.sin(p) * Math.sin(t)).multiplyScalar(.725); ball.add(m); live.pins[c] = m; }
  // passport stand, luggage, plants, a little plane
  g.add(at(G(cyl(.34, .38, .06, BRASS), cyl(.05, .05, .86, BRASS), (() => { const t = G(box(.78, .06, .56, WOOD, .02), at(box(.32, .03, .44, '#8C2F45', .01), -.17, .06, 0), at(box(.3, .03, .42, '#FFFDF9', .01), .16, .06, 0), at(cyl(.09, .09, .012, BRASS), -.17, .09, 0)); t.rotation.x = .35; return at(t, 0, .88, 0); })()), 3.05, .05, 1.1, -.5));
  const cart = G(at(box(1.05, .08, .62, '#8C2F45', .03), 0, .16, 0), [[-.42, -.24], [.42, -.24], [-.42, .24], [.42, .24]].map(([x, z]) => at(sph(.07, '#3D4234'), x, .09, z)), [-.46, .46].flatMap(x => [-.27, .27].map(z => limb([x, .2, z], [x * .92, 1.5, z * .8], .022, BRASS))), limb([-.43, 1.5, -.21], [.43, 1.5, -.21], .022, BRASS), limb([-.43, 1.5, .21], [.43, 1.5, .21], .022, BRASS), limb([-.43, 1.5, -.21], [-.43, 1.5, .21], .022, BRASS), limb([.43, 1.5, -.21], [.43, 1.5, .21], .022, BRASS), at(box(.62, .42, .4, '#C98F6B', .07), -.08, .24, 0), at(box(.5, .3, .34, CREAM, .06), -.02, .67, 0, .08), at(box(.03, .43, .41, WOOD, .01), .06, .24, 0));
  g.add(at(cart, 1.55, .05, -2.35, .1), at(pot(1.9, '#5F8064'), -3.4, .05, -2.35), at(pot(1.6, '#5F8064'), 3.5, .05, -2.5), at(pot(1.25, '#6E8B5E'), 3.45, .05, 2.35));
  const plane = G(limb([-.55, 0, 0], [.5, 0, 0], .12, CREAM), at(sph(.12, TEAL, 1.4, 1, 1), .52, 0, 0), at(box(.3, .03, 1.5, CREAM, .01), .02, -.02, 0), at(box(.2, .3, .03, '#E8679F', .01), -.58, .06, 0), at(box(.16, .025, .55, CREAM, .01), -.56, .08, 0)); plane.userData.dyn = 1; plane.position.set(-1.9, 3.0, -1.7); live.plane = plane; g.add(plane, at(cyl(.008, .008, .5, BRASS), -1.9, 3.1, -1.7));
  g.userData.live = live;
  // pictures arrive after the room is there
  const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  img('img/map-land.svg').then(l => { const {x, w, h, t} = map; x.drawImage(l, 0, 60, 1440, 620, 0, 0, w, h); const sx = 1, sy = h / 620; for (const [la, lo] of Object.values(pins)) { const X = (lo + 180) / 360 * 1440 * sx, Y = ((90 - la) / 180 * 720 - 60) * sy; const gl = x.createRadialGradient(X, Y, 1, X, Y, 24); gl.addColorStop(0, '#FFF2C9'); gl.addColorStop(.25, '#FFD97Acc'); gl.addColorStop(1, '#FFD97A00'); x.fillStyle = gl; x.fillRect(X - 24, Y - 24, 48, 48); x.fillStyle = '#FFFDF9'; x.beginPath(); x.arc(X, Y, 5, 0, 7); x.fill(); } t.needsUpdate = true;
    const s = canvas(1440, 720, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#8FC3C6'); q.addColorStop(.5, '#3F8087'); q.addColorStop(1, '#8FC3C6'); x.fillStyle = q; x.fillRect(0, 0, w, h); x.filter = 'none'; x.drawImage(l, 0, 0, w, h); x.fillStyle = '#F3ECE0'; x.fillRect(0, h * .9, w, h); x.strokeStyle = '#FFFFFF2e'; for (let i = 1; i < 12; i++) { x.beginPath(); x.moveTo(i * 120, 0); x.lineTo(i * 120, h); x.moveTo(0, i * 60); x.lineTo(w, i * 60); x.stroke(); } }); ball.material.map = s.t; ball.material.needsUpdate = true; }).catch(() => {});
  const L = new T.TextureLoader(), real = PLACES.filter(p => p.win); live.show = n => live.wins.forEach((m, i) => { const p = real[(n + i) % real.length]; if (p) L.load(`img/t-${p.id}.webp`, t => { t.colorSpace = T.SRGBColorSpace; m.material.map?.dispose(); m.material.map = t; m.material.color.set('#fff'); m.material.needsUpdate = true; }); }); live.show(0);
  return g;
}
const now = z => new Intl.DateTimeFormat('en-GB', {timeZone: z, hour: 'numeric', minute: 'numeric', hour12: false}).format(new Date()).split(':').map(Number);
const face2 = c => { const [h, m] = now(c.z); if (m === c.last) return; c.last = m; const {x, w, t} = c; x.clearRect(0, 0, 256, 300); x.translate(128, 124); const night = h < 6 || h > 18; x.fillStyle = '#D9AE62'; x.beginPath(); x.arc(0, 0, 118, 0, 7); x.fill(); x.fillStyle = night ? '#153F45' : '#FFF9EE'; x.beginPath(); x.arc(0, 0, 104, 0, 7); x.fill(); const ink = night ? '#FFF9EE' : '#153F45'; x.strokeStyle = ink; x.lineCap = 'round'; for (let i = 0; i < 12; i++) { x.lineWidth = i % 3 ? 4 : 9; x.beginPath(); x.moveTo(0, -92); x.lineTo(0, -80); x.stroke(); x.rotate(PI / 6); }
  for (const [a, l, k] of [[(h % 12 + m / 60) / 6 * PI, 48, 13], [m / 30 * PI, 72, 8]]) { x.save(); x.rotate(a); x.lineWidth = k; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -l); x.stroke(); x.restore(); } x.fillStyle = '#D9AE62'; x.beginPath(); x.arc(0, 0, 9, 0, 7); x.fill(); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#FFF9EE'; x.font = '600 42px Montserrat'; x.textAlign = 'center'; x.fillText(c.n, 128, 288); t.needsUpdate = true; };
let tm = 0, wn = 0, sp = null, idle = 0; const E = k => 1 - (1 - k) ** 3.2;
// turn the ball until [lat, lon] looks at the camera
export function spin(live, c, face, calm, done) { const [la, lo] = pins[c], d = 2 * PI, b = live.ball.rotation.y, end = face - (lo + 180) / 180 * PI + PI / 2; let to = end; while (to < b + (calm ? 0 : d * 4)) to += d; sp = {c, from: b, to, x0: live.tilt.rotation.x, x1: la / 180 * PI * .8, t: 0, T: calm ? .6 : 4.2, done}; for (const k in live.pins) live.pins[k].scale.setScalar(1); }
export function step(live, dt, calm) {
  tm += dt; live.clocks.forEach(face2); if (!calm) { live.plane.rotation.set(0, .6 + Math.sin(tm * .4) * .25, Math.sin(tm * .7) * .06); live.plane.position.y = 3 + Math.sin(tm * .9) * .04; }
  if ((wn += dt) > 9) { wn = 0; live.show(++idle); }
  if (sp) { sp.t += dt; const k = Math.min(1, sp.t / sp.T), e = E(k); live.ball.rotation.y = sp.from + (sp.to - sp.from) * e; live.tilt.rotation.x = sp.x0 + (sp.x1 - sp.x0) * e; if (k === 1) { const {c, done} = sp; sp = null; live.hold = 1; live.pins[c].scale.setScalar(2.4); done?.(c); } }
  else if (!live.hold && !calm) live.ball.rotation.y += dt * .12;
}
