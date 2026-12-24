// The Sauna, inside: a fan of warm benches around hot stones, a round window over a lake. Built when somebody walks in.
import * as T from 'three';
import * as W from './world.js';
import {hooks} from './shops.js';
const {G, at, box, cyl, sph, tor, limb} = W, PI = Math.PI;
const WALNUT = '#5B3724', DARK = '#3B261B', HONEY = '#B87C4E', ASPEN = ['#E6BD8F', '#DDB081', '#EBC79E'], BRASS = '#C99A55', CREAM = '#FBF2E6', IRON = '#2E2A28', FELT = '#8A9578';
const HOT = [1.45, .4], PAIL = [.2, 1.3], A0 = PI * .25, A1 = PI * .84;       // the stones, the bucket, and how far the fan opens
const TIER = [[1.78, .42], [2.28, .84], [2.78, 1.26]];                        // where each bench begins, and how high it is
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const glowing = (map, o = {}) => new T.MeshBasicMaterial({map, toneMapped: false, ...o});
const plane = (w, h, m) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.receiveShadow = !!m.isMeshLambertMaterial; p.userData.dyn = 1; return p; };
let sd = 5; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
// a slice of a ring lying flat, h thick, around the stones
const slice = (r1, r2, h, m, b = 0) => { const s = new T.Shape(); s.absarc(0, 0, r2, A0, A1, false); s.absarc(0, 0, r1, A1, A0, true); s.closePath(); const o = W.ext(s, h, m, {b}); if (typeof m !== 'string') o.castShadow = false; o.rotation.x = -PI / 2; return o; };
const spin = (r, a) => [HOT[0] + Math.cos(a) * r, HOT[1] - Math.sin(a) * r];
const hatShape = c => { const m = new T.Mesh(new T.LatheGeometry([[0, .56], [.07, .54], [.15, .44], [.25, .26], [.31, .09], [.41, .02], [.42, -.02], [.3, 0]].map(p => new T.Vector2(...p)), 32), new T.MeshLambertMaterial({color: c, side: T.DoubleSide})); m.castShadow = m.receiveShadow = true; return G(m, at(tor(.305, .022, BRASS), 0, .09, 0)); };
const hat = c => { const h = hatShape(c); h.children[1].rotation.x = PI / 2; return h; };

export function sauna() {
  const g = G(), live = {heat: 0, t: -1, pour: -1, wet: 9}; sd = 5;
  const led = new T.MeshBasicMaterial({color: '#FFCB82', toneMapped: false}), led2 = new T.MeshBasicMaterial({color: '#FFB45E', toneMapped: false}); live.led = led;
  // floor: dark honed stone, thin brass lines, a pebble ring around the stones
  const floor = canvas(1536, 1152, (x, w, h) => { const S = 192; x.fillStyle = '#4A3A31'; x.fillRect(0, 0, w, h);
    for (let a = 0; a < 8; a++) for (let b = 0; b < 6; b++) { x.fillStyle = ['#77614F', '#7D6653', '#725C4B', '#806A57'][Math.floor(rnd() * 4)]; x.fillRect(a * S + 1.5, b * S + 1.5, S - 3, S - 3); x.save(); x.beginPath(); x.rect(a * S + 2, b * S + 2, S - 4, S - 4); x.clip(); for (let i = 0; i < 6; i++) { x.strokeStyle = i % 2 ? '#665140' : '#97806B'; x.globalAlpha = .28; x.lineWidth = 1 + rnd() * 6; const y = b * S + rnd() * S; x.beginPath(); x.moveTo(a * S, y); x.bezierCurveTo(a * S + 60, y + rnd() * 40 - 20, a * S + 130, y + rnd() * 40 - 20, a * S + S, y + rnd() * 30 - 15); x.stroke(); } x.restore(); }
    const cx = (HOT[0] + 4) * S, cy = (HOT[1] + 3) * S; x.fillStyle = '#4A3A31'; x.beginPath(); x.arc(cx, cy, 1.24 * S, 0, 7); x.fill(); for (let k = 0; k < 900; k++) { const q = rnd() * 7, r = (.5 + rnd() * .69) * S; x.fillStyle = ['#D9C3A6', '#BFA588', '#A48A70', '#E8D8C0'][k % 4]; x.beginPath(); x.ellipse(cx + Math.cos(q) * r, cy + Math.sin(q) * r, 5 + rnd() * 6, 4 + rnd() * 4, rnd() * 3, 0, 7); x.fill(); }
    x.strokeStyle = '#D9AE6C'; x.lineWidth = 7; x.beginPath(); x.arc(cx, cy, 1.24 * S, 0, 7); x.stroke(); x.lineWidth = 5; x.strokeRect(30, 30, w - 60, h - 60); });
  const fl = plane(8, 6, new T.MeshLambertMaterial({map: floor})); fl.rotation.x = -PI / 2; fl.position.y = .046; g.add(at(box(8.4, .3, 6.4, WALNUT, .1), 0, -.32, 0), at(box(8, .04, 6, DARK, .01), 0, 0, 0), fl);
  // walls: walnut boards, and over the benches a wave of honey-colored slats with light behind it
  g.add(at(box(8.3, 3.5, .2, WALNUT, .05), 0, 0, -3.1), at(box(.2, 3.5, 6.3, WALNUT, .05), -4.1, 0, 0), at(box(8.4, .12, .34, HONEY, .04), 0, 3.5, -3.1), at(box(.34, .12, 6.4, HONEY, .04), -4.1, 3.5, 0));
  for (let i = 0; i < 24; i++) g.add(at(box(.05, 3.42, .235, i % 3 ? '#6B4430' : '#74492F', .015), -3.98, .05, -2.86 + i * .25)); for (let i = 0; i < 10; i++) g.add(at(box(.235, 3.42, .05, i % 3 ? '#6B4430' : '#74492F', .015), -3.86 + i * .25, .05, -2.98));
  const wash = canvas(1024, 512, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#7A4727'); q.addColorStop(.35, '#D98B45'); q.addColorStop(.75, '#FFC574'); q.addColorStop(1, '#FFD894'); x.fillStyle = q; x.fillRect(0, 0, w, h); });
  live.wash = glowing(wash); g.add(at(plane(5.52, 3.4, live.wash), 1.23, 1.78, -2.985)); const N = 46;
  for (let i = 0; i < N; i++) { const u = i / (N - 1), top = 2.62 + Math.sin(u * PI * 2.1 + .5) * .42 + Math.sin(u * 9) * .06, dp = .1 + (Math.sin(u * PI * 3.2 + 1) * .5 + .5) * .16; g.add(at(box(.07, top - .1, dp, ['#C58A58', '#B97E4D', '#D09865'][i % 3], .012), -1.46 + u * 5.38, .1, -2.96 + dp / 2)); }
  // the round window: evening over a lake, a barrel sauna on the shore
  const view = canvas(1024, 1024, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, 640); q.addColorStop(0, '#132447'); q.addColorStop(.5, '#2F5C7E'); q.addColorStop(.82, '#8FA9A0'); q.addColorStop(1, '#F2C08A'); x.fillStyle = q; x.fillRect(0, 0, w, 640);
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,250,230,${.3 + rnd() * .6})`; const r = 1 + rnd() * 2.2; x.beginPath(); x.arc(rnd() * w, rnd() * 380, r, 0, 7); x.fill(); }
    for (const [c, y, a, k, o] of [['#4B6B7C', 600, 120, 1.6, .5], ['#33525F', 625, 70, 2.6, 1.6]]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, 660); for (let i = 0; i <= 80; i++) { const u = i / 80; x.lineTo(u * w, y - Math.abs(Math.sin(u * PI * k + o)) * a - Math.sin(u * 23) * 4); } x.lineTo(w, 660); x.fill(); }
    const l = x.createLinearGradient(0, 640, 0, h); l.addColorStop(0, '#E3B383'); l.addColorStop(.16, '#7D9C9C'); l.addColorStop(1, '#1B3B52'); x.fillStyle = l; x.fillRect(0, 640, w, h); for (let i = 0; i < 46; i++) { x.fillStyle = `rgba(255,226,180,${.4 - i * .007})`; const L = 40 + rnd() * 220; x.fillRect(rnd() * w - L / 2, 648 + i * 7, L, 2.4); }
    const pine = (X, Y, H, c) => { x.fillStyle = c; for (let k = 0; k < 6; k++) { const yy = Y - H + k * H / 6.6, ww = H * (.07 + k * .042); x.beginPath(); x.moveTo(X, yy - H * .08); x.lineTo(X + ww, yy + H / 4.6); x.lineTo(X - ww, yy + H / 4.6); x.fill(); } x.fillRect(X - H * .02, Y - H * .1, H * .04, H * .12); };
    for (let i = 0; i < 26; i++) pine(i * 42 + rnd() * 20, 652 + rnd() * 8, 60 + rnd() * 70, '#23444A');
    // the shore, the barrel and its light on the water
    x.fillStyle = '#1D3632'; x.beginPath(); x.moveTo(430, h); x.bezierCurveTo(480, 850, 640, 790, w, 770); x.lineTo(w, h); x.fill(); pine(955, 830, 380, '#16302F'); pine(870, 800, 260, '#1B3836'); pine(70, 1010, 480, '#14292B'); pine(160, 1010, 330, '#1A3334');
    const bl = x.createRadialGradient(640, 770, 20, 640, 770, 240); bl.addColorStop(0, '#FFC26ACC'); bl.addColorStop(1, '#FFC26A00'); x.fillStyle = bl; x.fillRect(380, 520, 520, 500);
    x.fillStyle = '#7C4B2D'; x.beginPath(); x.roundRect(640, 672, 190, 176, 40); x.fill(); x.strokeStyle = '#A56A40'; x.lineWidth = 5; for (let i = 1; i < 7; i++) { x.beginPath(); x.moveTo(650, 672 + i * 25); x.lineTo(828, 672 + i * 25); x.stroke(); } x.strokeStyle = '#2A1B14'; x.lineWidth = 8; for (const X of [712, 800]) { x.beginPath(); x.moveTo(X, 674); x.lineTo(X, 846); x.stroke(); }
    x.fillStyle = '#B07446'; x.beginPath(); x.arc(645, 760, 90, 0, 7); x.fill(); x.fillStyle = '#FFD98F'; x.beginPath(); x.roundRect(614, 716, 62, 126, 30); x.fill(); x.fillStyle = '#FFF1CC'; x.beginPath(); x.roundRect(626, 730, 38, 100, 18); x.fill(); x.fillStyle = '#241A16'; x.fillRect(762, 610, 20, 66); for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(255,255,255,${.3 - i * .03})`; x.beginPath(); x.arc(772 + Math.sin(i) * 14 + i * 7, 598 - i * 24, 13 + i * 5, 0, 7); x.fill(); } });
  const WZ = -.05, WY = 1.92, R = 1.28, turnL = o => { o.rotation.y = PI / 2; return o; }, round = (r, m) => { const o = new T.Mesh(new T.CircleGeometry(r, 64), m); o.userData.dyn = 1; return turnL(o); };
  live.north = canvas(1024, 512, (x, w, h) => { for (let i = 0; i < 128; i++) { const u = i / 128, y = 170 + Math.sin(u * PI * 4) * 60 + Math.sin(u * PI * 10) * 16, H = 170 + Math.sin(u * PI * 6 + 1) * 80, a = .3 + .3 * Math.sin(u * PI * 8 + 2) ** 2, q = x.createLinearGradient(0, y - H * .7, 0, y + 60); q.addColorStop(0, 'rgba(120,130,235,0)'); q.addColorStop(.6, `rgba(96,226,186,${a * .6})`); q.addColorStop(.88, `rgba(160,255,206,${a})`); q.addColorStop(1, 'rgba(160,255,206,0)'); x.fillStyle = q; x.fillRect(u * w, y - H * .7, w / 128 + 1, H * .7 + 60); } }); live.north.wrapS = T.RepeatWrapping; live.north.repeat.set(.6, 1);
  live.nm = glowing(live.north, {transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .8}); const sky = new T.Shape(); sky.absarc(0, 0, R, .02, PI - .02, false); const skyG = new T.ShapeGeometry(sky, 48), sp = skyG.attributes.position, su = skyG.attributes.uv; for (let i = 0; i < sp.count; i++) su.setXY(i, sp.getX(i) / R / 2 + .5, sp.getY(i) / R); const north = new T.Mesh(skyG, live.nm); north.userData.dyn = 1; turnL(north);
  const f1 = turnL(tor(R + .07, .13, HONEY)), f2 = turnL(tor(R - .04, .028, BRASS)), f3 = turnL(new T.Mesh(new T.TorusGeometry(R + .235, .022, 8, 72), led)); f1.scale.z = f3.scale.z = 1; g.add(at(round(R, glowing(view)), -3.93, WY, WZ), at(north, -3.92, WY, WZ), at(f1, -3.95, WY, WZ), at(f2, -3.88, WY, WZ), at(f3, -3.94, WY, WZ));
  // a low bench under the window, with a cushion
  g.add(at(box(.62, .1, 2.9, ASPEN[0], .03), -3.6, .42, WZ), at(box(.5, .38, .12, WALNUT, .03), -3.62, .05, WZ - 1.2), at(box(.5, .38, .12, WALNUT, .03), -3.62, .05, WZ + 1.2), at(box(2.7, .025, .03, led, .005), -3.31, .385, WZ, PI / 2), at(box(.5, .14, .95, '#E9D3B4', .06), -3.6, .52, WZ - .72), at(box(.16, .4, .5, '#C7603F', .08), -3.76, .64, WZ - 1.0, .12));
  // the fan of benches: three steps, light under every edge
  TIER.forEach(([r, h], i) => { const deep = i === 2 ? .5 : .52, n = 4, w = deep / n; g.add(at(slice(r + .05, i === 2 ? 3.3 : r + deep, h - .07, DARK), HOT[0], .045, HOT[1])); for (let k = 0; k < n; k++) g.add(at(slice(r + k * w + .008, r + (k + 1) * w - .008, .05, ASPEN[(k + i) % 3], .008), HOT[0], h - .02, HOT[1])); g.add(at(slice(r + .02, r + .05, .035, led), HOT[0], h - .085, HOT[1])); });
  // closed ends, the backrest and the deck behind it
  for (const a of [A0, A1]) TIER.forEach(([r, h], i) => { const b = box(.52, h - .02, .05, ASPEN[1], .012), [x, z] = spin(r + .26, a + (a === A0 ? -.012 : .012)); b.rotation.y = a; g.add(at(b, x, .045, z)); b.rotation.y = a; });
  for (let i = 0; i < 44; i++) { const a = A0 + .01 + (A1 - A0 - .02) * i / 43, [x, z] = spin(3.27, a); if (z < -2.86) continue; const b = box(.055, .62, .13, ASPEN[i % 3], .015); g.add(at(b, x, 1.3, z, a)); } const cap = slice(3.2, 3.33, .05, HONEY, .006); g.add(at(cap, HOT[0], 1.9, HOT[1] + .06));
  // folded towels and headrests on the benches
  [[1.85, 2, CREAM], [2.35, 1, '#E9B99B'], [1.25, 2, CREAM]].forEach(([a, i, c]) => { const [x, z] = spin(TIER[i][0] + .25, a); g.add(at(box(.5, .07, .4, c, .03), x, TIER[i][1] + .04, z, a - PI / 2), at(box(.46, .06, .36, i === 1 ? CREAM : '#D9C6A6', .03), x, TIER[i][1] + .1, z, a - PI / 2)); });
  // the stones: an iron basket full of them, glowing from inside
  const bars = Array.from({length: 26}, (_, i) => { const a = i * PI / 13; return at(box(.035, .92, .035, IRON, .008), Math.cos(a) * .6, .08, Math.sin(a) * .6, -a); }), hoop = (y, r, c, q = .03) => { const t = tor(r, q, c); t.rotation.x = PI / 2; return at(t, 0, y, 0); };
  live.core = new T.MeshLambertMaterial({color: '#5A3426', emissive: '#FF5A1E', emissiveIntensity: .8}); live.stone = ['#5E6064', '#73757A', '#4E5054'].map(c => new T.MeshLambertMaterial({color: c, emissive: '#FF4A12', emissiveIntensity: .03}));
  const core = cyl(.5, .5, .9, live.core), rocks = []; for (let y = 0; y < 5; y++) for (let i = 0; i < 13; i++) { const a = i * PI / 6.5 + y * .24, s = sph(.145, live.stone[(i + y) % 3], 1 + rnd() * .2, .72 + rnd() * .2, .9); s.rotation.set(rnd(), rnd() * 3, rnd()); rocks.push(at(s, Math.cos(a) * .475, .2 + y * .175, Math.sin(a) * .475)); }
  for (let i = 0; i < 34; i++) { const q = Math.sqrt(i / 34) * .5, a = i * 2.4, s = sph(.13 + rnd() * .05, live.stone[i % 3], 1.15, .75, 1); s.rotation.set(rnd(), rnd() * 3, rnd()); rocks.push(at(s, Math.cos(a) * q, 1.0 + (.5 - q) * .36, Math.sin(a) * q)); }
  g.add(at(G(cyl(.74, .78, .08, IRON), at(core, 0, .08, 0), rocks, bars, hoop(.12, .61, BRASS, .035), hoop(.55, .615, IRON, .022), hoop(1.0, .615, BRASS, .035)), HOT[0], .05, HOT[1]));
  live.lamp = new T.PointLight('#FF8A45', 6, 6, 1.5); live.lamp.position.set(HOT[0] + .1, 2.3, HOT[1] - .3); g.add(live.lamp); const w1 = new T.PointLight('#FFB765', 5, 5.5, 1.5); w1.position.set(1.4, 2.7, -1.9); g.add(w1);
  // bucket on a slice of trunk, the ladle waits in it
  const pail = G(cyl(.27, .22, .4, ASPEN[1]), at(cyl(.235, .235, .02, '#9FD8E4', {e: .35}), 0, .388, 0), hoop(.41, .255, ASPEN[2], .022), hoop(.09, .235, BRASS, .016), hoop(.32, .262, BRASS, .016)); g.add(at(G(cyl(.36, .38, .4, '#8C5C3C'), at(cyl(.33, .33, .02, '#E3BC90'), 0, .39, 0), at(pail, 0, .41, 0)), PAIL[0], .05, PAIL[1]));
  live.ladle = G(at(cyl(.115, .085, .11, HONEY), 0, -.05, 0), limb([.09, .02, 0], [.72, .42, 0], .024, HONEY), at(sph(.035, BRASS), .74, .435, 0)); live.ladle.traverse(o => o.userData.dyn = 1); g.add(live.ladle); rest(live);
  live.drops = Array.from({length: 7}, () => { const d = new T.Mesh(new T.SphereGeometry(.03, 8, 8), new T.MeshBasicMaterial({color: '#CDEBF2', transparent: true, opacity: 0})); d.userData.dyn = 1; g.add(d); return d; });
  // steam: soft clouds that always look at the camera
  const puff = canvas(128, 128, x => { const q = x.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, 'rgba(255,250,242,.95)'); q.addColorStop(.4, 'rgba(255,248,238,.45)'); q.addColorStop(1, 'rgba(255,248,238,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); });
  live.puffs = Array.from({length: 34}, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({map: puff, transparent: true, depthWrite: false, opacity: 0})); s.userData.dyn = 1; const a = i * 2.4; s.userData.p = {a, q: .25 + (i % 7) / 7, s: .75 + (i * 7 % 10) / 14, o: i / 34}; g.add(s); return s; });
  // hats on pegs, a shelf with oils and a sand timer, and a dial that shows the heat
  const pegs = [[-3.52, '#8A9578'], [-2.95, CREAM], [-2.38, '#C7603F']]; g.add(at(box(1.85, .16, .07, HONEY, .02), -2.9, 2.36, -2.92), ...pegs.map(([x, c]) => { const h = hat(c); h.scale.setScalar(.72); h.rotation.x = .5; return G(at(cyl(.03, .03, .2, BRASS), x, 2.4, -2.86), at(h, x, 2.12, -2.66)); }));
  const timer = G(at(box(.3, .035, .18, HONEY, .01), 0, 0, 0), at(box(.3, .035, .18, HONEY, .01), 0, .46, 0), [-.12, .12].map(x => at(cyl(.013, .013, .45, BRASS), x, .03, 0)), at(cyl(.08, .015, .19, '#F3E9DC'), 0, .255, 0), at(cyl(.015, .08, .2, '#F3E9DC'), 0, .045, 0), at(cyl(.012, .075, .1, '#C7603F'), 0, .037, .012));
  g.add(at(box(1.85, .07, .36, HONEY, .02), -2.9, 1.32, -2.8), at(box(1.75, .025, .03, led, .005), -2.9, 1.29, -2.64), at(timer, -3.45, 1.39, -2.76), ...[['#6E8F5B', .3], ['#B9793F', .36], ['#5E8FA0', .28]].map(([c, h], i) => at(G(cyl(.075, .08, h, c), at(cyl(.03, .03, .09, IRON), 0, h, 0), at(box(.1, .11, .015, CREAM, .004), 0, .08, .075)), -2.98 + i * .22, 1.39, -2.76)), at(W.pot(.42, '#8C9A72'), -2.22, 1.39, -2.76));
  const dial = canvas(256, 256, x => { x.fillStyle = CREAM; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); x.lineWidth = 16; for (const [a, b, c] of [[.75, 1.25, '#E9C49A'], [1.25, 1.8, '#E0954F'], [1.8, 2.25, '#C7502F']]) { x.strokeStyle = c; x.beginPath(); x.arc(128, 128, 98, a * PI, b * PI); x.stroke(); } x.fillStyle = '#5C3A24'; x.font = '600 38px "Playfair Display"'; x.textAlign = 'center'; x.fillText('°C', 128, 206); });
  const face = new T.Mesh(new T.CircleGeometry(.27, 40), new T.MeshLambertMaterial({map: dial})); face.userData.dyn = 1; live.needle = G(at(box(.026, .2, .012, '#5C3A24', .004), 0, 0, 0)); live.needle.traverse(o => o.userData.dyn = 1); const rimD = cyl(.31, .31, .07, BRASS); rimD.rotation.x = PI / 2; g.add(at(rimD, -1.8, 1.98, -2.98), at(face, -1.8, 1.98, -2.9), at(live.needle, -1.8, 1.98, -2.885));
  // towels on a stool, a bowl of birch, green in the corners
  const stool = G(at(box(.95, .09, .62, ASPEN[0], .03), 0, .42, 0), [-.36, .36].map(x => at(box(.09, .42, .5, WALNUT, .02), x, 0, 0)), [CREAM, '#C6CEB4', CREAM, '#E9B99B', CREAM].map((c, i) => at(box(.62 - i * .015, .115, .46, c, .05), -.08, .51 + i * .118, 0))); g.add(at(stool, STOOL[0], .05, STOOL[1], .25));
  const birch = G(cyl(.3, .22, .42, '#4B4540'), hoop(.4, .3, BRASS, .018), limb([0, .35, 0], [.03, .95, 0], .03, '#D9C9B2'), limb([0, .35, 0], [-.18, .9, .05], .022, '#D9C9B2'), limb([0, .35, 0], [.2, .88, -.03], .022, '#D9C9B2'), Array.from({length: 26}, (_, i) => at(sph(.13, ['#7F9A5F', '#93A86C', '#6E8A52'][i % 3], .8, 1.2, .55), Math.cos(i * 2.4) * (.08 + i % 6 * .055), .82 + i % 7 * .1, Math.sin(i * 2.4) * (.08 + i % 6 * .05), i)));
  g.add(at(birch, -3.45, .05, -2.3), at(W.pot(1.2, '#7F9068'), 3.5, .05, 2.45));
  // who comes to sit next to you after a minute
  const cap2 = hat(FELT); cap2.scale.setScalar(.3); const duck = G(at(sph(.17, '#FFD04A', 1.25, .85, 1), 0, .13, 0), at(sph(.115, '#FFD04A'), .13, .32, 0), at(sph(.05, '#F08A3C', 1.3, .5, 1), .26, .31, 0), at(sph(.018, '#2e2a26'), .215, .355, .06), at(sph(.018, '#2e2a26'), .215, .355, -.06), at(cap2, .12, .39, 0)); duck.traverse(o => o.userData.dyn = 1); duck.visible = false; g.add(duck); live.duck = duck;
  g.userData.live = live; live.step = step.bind(null, live); paint(live); return g;
}
const STOOL = [-3.0, 2.15];

const FROM = [PAIL[0] + .02, .93, PAIL[1]], OVER = [HOT[0] - .28, 1.62, HOT[1] + .22];
const rest = l => { l.ladle.position.set(...FROM); l.ladle.rotation.set(0, .7, 0); };
const paint = l => { const k = l.heat; l.lamp.intensity = 4 + 7 * k; l.core.emissiveIntensity = .8 + k; l.stone.forEach(m => m.emissiveIntensity = .03 + .16 * k); l.needle.rotation.z = .75 - k * 2.1; };
export const pour = l => { if (l.pour >= 0) return false; l.pour = 0; return true; };
let tm = 0;
function step(l, dt, calm) {
  tm += dt; l.wet += dt;
  if (l.pour >= 0) { const t = l.pour += dt, s = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); }, k = s(t / .55) - s((t - 1.25) / .55), tip = s((t - .55) / .25) - s((t - 1.05) / .2);
    l.ladle.position.set(FROM[0] + (OVER[0] - FROM[0]) * k, FROM[1] + (OVER[1] - FROM[1]) * k + Math.sin(k * PI) * .3, FROM[2] + (OVER[2] - FROM[2]) * k); l.ladle.rotation.set(0, .7 + k * 2.1, tip * 1.1);
    l.drops.forEach((d, i) => { const q = (t - .68 - i * .035) / .3; d.material.opacity = q > 0 && q < 1 ? .9 : 0; d.position.set(OVER[0] + .1 + i % 3 * .05, OVER[1] - .05 - q * q * .42, OVER[2] - .08 + (i % 4) * .04); });
    if (t > .85 && t - dt <= .85) { l.wet = 0; l.heat = Math.min(1, l.heat + .3); hooks.hiss?.(); } if (t > 1.85) { l.pour = -1; rest(l); } }
  l.heat = Math.max(l.t >= 0 ? .12 : 0, l.heat - dt * .022); paint(l);
  // a thin veil all the time, a big cloud after every ladle
  const burst = calm ? .35 * Math.max(0, 1 - l.wet / 6) : Math.max(0, 1 - l.wet / 9);
  l.puffs.forEach((p, i) => { const u = p.userData.p, idle = i < 6, q = idle && burst <= 0 ? (tm * .13 + u.o * 5.6) % 1 : Math.max(0, Math.min(1, (l.wet - u.o * .7) / (4.4 + u.s * 3.4))), e = 1 - (1 - q) ** 2.4, big = !(idle && burst <= 0);
    if (big && (burst <= 0 || q <= 0 || q >= 1)) { p.material.opacity = 0; return; } const r = big ? u.q * (.3 + e * 3.1) : .12 + q * .3, a = u.a + (calm ? 0 : Math.sin(tm * .4 + i) * .12); p.position.set(HOT[0] + Math.cos(a) * r, 1.2 + e * (big ? 1.1 + u.s * .8 : 1.3), HOT[1] + Math.sin(a) * r - (big ? e * .35 : 0)); p.scale.setScalar((big ? .6 + e * 2.8 : .35 + q * .75) * u.s); p.material.opacity = (big ? .4 : .2) * Math.min(1, q * 9) * (1 - q) ** 1.1; });
  if (!calm) { live2(l); }
}
const live2 = l => { l.north.offset.x = Math.sin(tm * .05) * .3 + tm * .006; l.nm.opacity = .72 + Math.sin(tm * .5) * .16; };

// ---------- a round on the bench
const LINES = [[0, 'Hat on. Shoulders down.'], [6, 'Pour some water on the stones.'], [15, 'Look at the lights over the lake.'], [26, 'No phone in here. Well, except this one.'], [38, 'Listen to the stones.'], [50, 'Is somebody coming in?'], [60, 'The duck. It got cold in the plunge.'], [74, 'It even has its own hat.'], [92, 'It never asks for the time.'], [120, 'Two minutes. You are a regular now.'], [150, 'The duck wants one more ladle.']];
export const SEAT = 1.98; const seatAt = () => { const [r, h] = TIER[1], [x, z] = spin(r + .3, SEAT); return [x, h - .5, z]; };
let gear = null;
export function sit(l, me, robe) { l.t = 0; l.duck.visible = false; const [x, y, z] = seatAt(); me.position.set(x, y, z); me.rotation.y = Math.atan2(HOT[0] - x, HOT[1] - z); for (let i = 0; i < 4; i++) me.children[i].visible = false; const sk = '#D9A886', h = at(hat(FELT), 0, 1.62, -.03); h.rotation.x = -.08; gear = G(at(sph(.33, robe, 1, .52, 1.35), 0, .6, .24), h); for (const e of [-.13, .13]) gear.add(limb([e, .56, .56], [e, .2, .62], .072, sk), at(box(.16, .09, .28, '#FFFDF9', .04), e, .1, .68)); me.add(gear); return LINES[0][1]; }
export function sitStep(l, dt, me, calm) { l.t += dt; const t = l.t, d = l.duck; if (!calm) me.rotation.z = Math.sin(t * 1.3) * .012;
  if (t > 60) { const k = calm ? 1 : Math.min(1, (t - 60) / 1.6), [r, h] = TIER[1], a = SEAT + .36 + (1 - k) * .5, [x, z] = spin(r + .26, a); d.visible = true; d.position.set(x, h + .03 + (k < 1 ? Math.abs(Math.sin(k * PI * 4)) * .2 : calm ? 0 : Math.max(0, Math.sin(t * 1.7) - .92) * .5), z); d.rotation.y = Math.atan2(-(HOT[1] - z), HOT[0] - x) + (k < 1 ? -.9 : 0); }
  let s = LINES[0][1]; for (const [a, x] of LINES) if (t >= a) s = x; return s; }
export function up(l, me) { const s = Math.floor(l.t); l.t = -1; l.duck.visible = false; if (gear) gear.parent?.remove(gear); gear = null; for (let i = 0; i < 4; i++) me.children[i].visible = true; me.rotation.z = 0; const [x, z] = spin(1.42, SEAT + .35); me.position.set(x, .05, z); me.rotation.y = -.6; return s < 5 ? 'That was quick. The bench stays warm.' : `You sat for ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}. The cold plunge is in Recovery.`; }

// ---------- walking up to things. [x, z, distance, what]
export const SOLID = [[HOT[0], HOT[1], 1.02], ...[A0 + .1, 1.15, 1.5, 1.85, 2.2, A1 - .1].map(a => [...spin(2.75, a), 1.27]), [PAIL[0], PAIL[1], .6], [-3.6, -.05, .62, 1.6], [STOOL[0], STOOL[1], .72], [-3.45, -2.3, .55], [3.5, 2.45, .5]];
export const SPOTS = [[...spin(1.5, SEAT + .3), 1.0, 'bench'], [HOT[0] - .35, HOT[1] + 1.35, 1.0, 'stones'], [-2.6, -2.05, 1.05, 'hats'], [-2.8, -.05, 1.0, 'barrel'], [STOOL[0] + .75, STOOL[1] - .1, .9, 'towels']];
const show = id => () => hooks.detail(id);
export const about = k => k === 'bench' ? ['The warm bench', 'Put a hat on, sit down and stay a while.', 'Take a seat', () => hooks.warm()]
  : k === 'stones' ? ['The hot stones', 'One ladle of water and the whole room steams.', 'Pour water', () => hooks.pour()]
  : k === 'hats' ? ['The sauna hats', 'Looks funny. Does it make the heat easier to enjoy?', 'See the card', show('hat')]
  : k === 'barrel' ? ['The barrel by the lake', 'Wood smell, real steam and how evenly the heat spreads.', 'See the card', show('barrel')]
  : ['The towels', 'Soft, quick to dry and big enough to sit on.', 'See the card', show('towel')];
