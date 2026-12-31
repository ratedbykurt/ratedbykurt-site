// The sand master: ten drawings in one line each, measured to a tenth of a percent. The lines fade, the hand turns around, and there is a cat.
import {T, PI, at, box, cyl, sph, tor, limb, G, canvas, basic, dyn, flat, ease, clamp, note, tell, count} from './gparts.js';
import {hooks, store} from './shops.js';
const line = (n, f) => Array.from({length: n + 1}, (_, i) => f(i / n)), TAU = PI * 2;
const heart = t => { const a = t * TAU + PI; return [.033 * 16 * Math.sin(a) ** 3 * .9, -.033 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * .9 - .03]; };
const star = t => { const k = Math.min(4.9999, t * 5), i = k | 0, f = k - i, P = j => { const a = -PI / 2 + j * TAU * 2 / 5; return [Math.cos(a) * .5, Math.sin(a) * .5 + .04]; }, [a, b] = P(i), [c, d] = P(i + 1); return [a + (c - a) * f, b + (d - b) * f]; };
const moon = t => { if (t < .68) { const a = .75 + t / .68 * 4.78; return [Math.cos(a) * .48, Math.sin(a) * .48]; } const u = (t - .68) / .32, k = 4 * u * (1 - u); return [.351 - k * .5, -.327 * (1 - 2 * u)]; };
// name, line, percent to pass, seconds the dots stay (0: always), seconds you have (0: any), cat visits, turned hand
export const TESTS = [
  ['A circle', line(140, t => [Math.cos(t * TAU - PI / 2) * .45, Math.sin(t * TAU - PI / 2) * .45]), 88, 0, 0, 0, 0],
  ['A calm wave', line(160, t => [-.82 + t * 1.64, Math.sin(t * TAU * 2.5) * .2]), 89, 0, 0, 0, 0],
  ['A heart', line(160, heart), 90, 0, 0, 1, 0],
  ['A star', line(200, star), 90, 5, 0, 1, 0],
  ['A spiral', line(320, t => { const a = t * TAU * 3.25, r = .05 + t * .47; return [Math.cos(a) * r, Math.sin(a) * r]; }), 91, 0, 22, 1, 0],
  ['The moon', line(180, moon), 91, 3.5, 20, 2, 0],
  ['A flower', line(420, t => { const a = t * PI, r = .52 * Math.sin(a * 5); return [Math.cos(a) * r, Math.sin(a) * r - .02]; }), 91, 0, 24, 2, 0],
  ['A knot', line(360, t => [Math.sin(t * TAU * 2) * .78, Math.sin(t * TAU * 3 + .5) * .46]), 91, 4, 24, 2, 0],
  ['A heart, backwards', line(160, heart), 88, 0, 26, 1, 1],
  ['The mandala', line(520, t => { const a = t * TAU; return [Math.cos(a) * .33 + Math.cos(a * 7) * .19, Math.sin(a) * .33 + Math.sin(a * 7) * .19]; }), 92, 6, 34, 3, 0]];
const LEAN = matchMedia('(pointer:coarse)').matches ? .2 : .115, NEAR = LEAN * .45;
const seg = (x, z, a, b) => { const u = b[0] - a[0], v = b[1] - a[1], k = clamp(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1), 0, 1); return Math.hypot(x - a[0] - u * k, z - a[1] - v * k); };
const off = (x, z, P) => { let m = 9; for (let i = 1; i < P.length; i++) m = Math.min(m, seg(x, z, P[i - 1], P[i])); return m; };
// how close: the mean distance of your line, times how much of the drawing is really there
export function judge(P, U) { if (U.length < 8) return 0; let e = 0; for (const [x, z] of U) e += Math.min(LEAN, off(x, z, P)); let c = 0; for (const [x, z] of P) if (U.some(q => Math.hypot(q[0] - x, q[1] - z) < NEAR)) c++; return Math.floor(1000 * Math.max(0, 1 - e / U.length / LEAN) * (c / P.length) ** 1.6) / 10; }
export const level = () => store.get('sandm', 0);

// o: the sand of sand.js. groove, each, H, smooth, hand, root (at the height of the sand), SW, SD
export function build(o) {
  const {SW, SD} = o, ghost = dyn(new T.Mesh(new T.PlaneGeometry(SW, SD), basic(null, {transparent: true, depthWrite: false, opacity: 0}))); ghost.visible = false; o.root.add(at(flat(ghost, -PI / 2), 0, .022, 0));
  // the cat: only the arm. Nobody has seen the rest
  const FUR = '#F3E3CF', TAB = '#D99A5E', arm = new T.Mesh(new T.CylinderGeometry(.08, .08, 1, 20), new T.MeshLambertMaterial({color: FUR})), bands = [0, 1, 2, 3].map(() => { const m = tor(.081, .017, TAB); m.rotation.y = PI / 2; return m; }), paw = dyn(G(arm, bands, sph(.115, FUR, 1.15, .7, 1), [-.075, -.026, .026, .075].map((z, i) => [at(sph(.036, FUR, 1.2, .8, .8), .108 - Math.abs(z) * .35, .0, z), at(sph(.008, '#FFFDF9', 3, .7, .7), .15 - Math.abs(z) * .35, -.004, z)]))); paw.visible = false; o.root.add(paw);
  arm.rotation.z = PI / 2; arm.castShadow = true;
  // the rest of the cat, just above the edge of the table
  const cat = dyn(G(sph(.2, FUR, 1, .86, 1.12), [-1, 1].map(q => [at((() => { const m = cyl(.004, .07, .13, TAB, {}, 4); m.rotation.x = q * .35; return m; })(), .02, .11, q * .13), at(sph(.05, '#26301F', .5, 1, .62), .16, .05, q * .085), at(sph(.014, '#FFFFFF'), .188, .07, q * .085 + .012), at(sph(.055, '#FFFDF9', .7, .7, 1), .165, -.05, q * .04)]), at(sph(.022, '#E58A93', .7, .7, 1.1), .205, -.015, 0), [-.07, 0, .07].map(z => at(limb([-.06, .165, z], [.08, .145, z], .014, TAB), 0, 0, 0)))); cat.visible = false; o.root.add(cat);
  const FX = new T.Vector3(), FY = new T.Vector3(), FZ = new T.Vector3(), FM = new T.Matrix4();
  let kit, s = null, saved = null;
  const L = () => TESTS[s.lv], say = t => { s.say = t; tell(t); };
  const dots = () => { const P = L()[1]; ghost.material.map?.dispose(); ghost.material.map = canvas(1470, 975, (x, w, h) => { const Q = ([a, b]) => [(a / SW + .5) * w, (b / SD + .5) * h]; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#6B4A63'; x.lineWidth = 7; x.setLineDash([1, 17]); x.beginPath(); P.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...Q(p))); x.stroke(); x.setLineDash([]); const [a, b] = Q(P[0]); x.fillStyle = '#E8679F'; x.beginPath(); x.arc(a, b, 17, 0, 7); x.fill(); x.fillStyle = '#FFFDF9'; x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); }); ghost.material.needsUpdate = true; };
  const bar = () => { const B = [s.ph === 'done' && s.pass && s.lv < TESTS.length - 1 ? 'Next drawing' : s.ph === 'done' ? 'Try again' : '', 'Draw freely', 'Step away'].filter(Boolean); kit.talk(`${note(s.ph === 'done' ? s.pct + '%' : s.lv + 1, '')}${B.map(b => `<button>${b}</button>`).join('')}`, (b, i) => { const k = B[i]; if (k === 'Step away') kit.stop(); else if (k === 'Draw freely') { leave(); o.free(); } else set(k === 'Next drawing' ? s.lv + 1 : s.lv); }); tell(s.say); };
  const rule = () => { const [n, , pct, see, , , turn] = L(); return `${KL(n)}. ${KL(`One line, ${pct} percent.`)}${turn ? ' ' + KL('Your hand goes the other way.') : see ? ' ' + KL('Look closely, the dots will fade.') : ''}`; };
  const set = lv => { s = {lv, ph: 'ready', U: [], t: 0, clock: 0, len: 0, pct: 0, cats: [], pen: null, say: ''}; const n = TESTS[lv][5]; s.cats = Array.from({length: n}, (_, i) => (i + .45 + Math.random() * .35) / n * .85); s.total = TESTS[lv][1].reduce((a, p, i, P) => i ? a + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0); o.smooth(); dots(); ghost.visible = true; ghost.material.opacity = .9; paw.visible = cat.visible = false; s.say = rule(); bar(); };
  const leave = () => { ghost.visible = paw.visible = cat.visible = false; if (saved) { o.restore(saved); saved = null; } s = null; };
  const finish = why => { if (s.ph !== 'draw') return; s.pen = null; s.ph = 'done'; const [, P, need] = L(), pct = s.pct = why === 'cat' ? 0 : judge(P, s.U); s.pass = pct >= need; ghost.visible = true; ghost.material.opacity = .55;
    if (s.pass) { const n = s.lv + 1; if (n > level()) store.set('sandm', n); hooks.did('sand', n); [523, 659, 784, 1047].forEach((f, i) => kit.tone(f, i * .1, 1, .13)); if (n === TESTS.length) kit.burst(); s.say = n === TESTS.length ? 'The mandala. You are the sand master now.' : n === 5 ? 'Five done. The cat respects you a little.' : pct > 97 ? 'Are you a machine?' : 'Passed. Do not get used to it.'; }
    else { [300, 226].forEach((f, i) => kit.tone(f, i * .16, .4, .14)); s.say = why === 'cat' ? 'The cat has your stick now.' : why === 'time' ? 'Time is up. The tide does not wait.' : need - pct < 1.5 ? `So close it hurts. You need ${need} percent.` : pct < 25 ? 'What is that?' : pct < 60 ? `The cat draws better. You need ${need} percent.` : `Not bad. Not enough. You need ${need} percent.`; } bar(); };
  const press = (x, z) => { if (L()[6]) x = -x; x = clamp(x, -SW / 2 + .02, SW / 2 - .02); z = clamp(z, -SD / 2 + .02, SD / 2 - .02); return [x, z]; };
  const put = (x, z) => { o.groove(x, z, .022, .044); s.U.push([x, z]); };
  // the cat aims at the stick, from the far side
  const visit = () => { const [x, z] = s.pen, side = x > 0 ? -1 : 1; s.paw = {t: 0, side, z: clamp(z, -SD / 2 + .15, SD / 2 - .15), to: x, wiped: 0}; kit.tone(1568, 0, .18, .1); kit.tone(2093, .12, .25, .08); say('Watch out. The cat.'); };
  return {
    get s() { return s; }, get on() { return !!s; },
    begin(k) { kit = k; saved ??= o.save(); set(Math.min(level(), TESTS.length - 1)); }, leave,
    down(p) { if (s.ph === 'done') { if (s.wait > .7) set(s.pass && s.lv < TESTS.length - 1 ? s.lv + 1 : s.lv); return; } if (s.ph !== 'ready' || s.settle > 0) return; const q = press(...p), a = L()[1][0]; if (Math.hypot(q[0] - a[0], q[1] - a[1]) > NEAR * 2.4) return say('Start at the pink dot.'); s.ph = 'draw'; s.pen = q; put(...q); say(L()[4] ? 'Go. The clock is running.' : 'Do not lift.'); },
    move(p) { if (s.ph !== 'draw' || !s.pen) return; const q = press(...p), [x, z] = s.pen, dx = q[0] - x, dz = q[1] - z, d = Math.hypot(dx, dz); if (d < .005) return; const n = Math.max(1, Math.ceil(d / .011)); for (let i = 1; i <= n; i++) put(x + dx * i / n, z + dz * i / n); s.len += d; s.pen = q; o.loud(Math.min(.24, d * 4)); o.grains(...q); if (s.cats.length && !s.paw && s.len > s.cats[0] * s.total) { s.cats.shift(); visit(); } },
    up() { if (s.ph !== 'draw') return; if (s.len < .12) { set(s.lv); return; } finish(); },
    tip() { return s?.pen; },
    step(dt) { const [, , , see, time] = L(); s.t += dt; s.settle = (s.settle ?? .5) - dt; if (s.ph === 'done') s.wait = (s.wait || 0) + dt; if (see && s.ph !== 'done') { ghost.material.opacity = .9 * clamp((see + .6 - s.t) / .6, 0, 1); }
      if (s.ph === 'draw' && time) { s.clock += dt; const l = Math.ceil(time - s.clock); if (l !== s.sec) { s.sec = l; count(l); if (l < 6) kit.tone(880, 0, .07, .12); } if (s.clock >= time) finish('time'); }
      const w = s.paw; paw.visible = cat.visible = !!w; if (!w) return; w.t += dt; const edge = SW / 2 + .12, a = w.t < .75 ? -.02 + Math.sin(w.t * 22) * .03 : w.t < 1.0 ? (w.t - .75) / .25 : w.t < 1.25 ? 1 : 1 - (w.t - 1.25) / .45, reach = edge + w.side * w.to + .12, x = -edge + Math.max(-.12, a * a * Math.sign(a) * reach); paw.rotation.y = w.side > 0 ? 0 : PI; paw.position.set(w.side * x, .045, w.z); const hx = edge + .22, l = Math.max(.05, hx + x); arm.scale.y = l; arm.position.set(-l / 2, .062, 0); bands.forEach((m, i) => m.position.set(-.2 - i * .2, .062, 0)); bands.forEach((m, i) => { m.visible = .2 + i * .2 < l; }); const up = Math.min(1, w.t * 5, (1.7 - w.t) * 5); cat.position.set(-w.side * hx, -.2 + up * .32, w.z - .02); FX.set(w.side * .5, .62, .72).normalize(); FZ.set(1, 0, -.5 * w.side / .72).cross(FX).cross(FX).normalize(); FZ.set(-FX.z, Math.sin(w.t * 9) * .08, FX.x).normalize(); FY.crossVectors(FZ, FX).normalize(); FZ.crossVectors(FX, FY); cat.quaternion.setFromRotationMatrix(FM.makeBasis(FX, FY, FZ));
      if (w.t > .75 && w.t < 1.25 && s.ph === 'draw') { const tip = w.side * x; for (let q = 0; q < 3; q++) o.each(tip - w.side * q * .08, w.z, .13, (i, dx, dz, d) => { if (d < .125) o.H[i] *= .35; }); const n = s.U.length; if (n) s.U = s.U.filter(([u, v]) => Math.abs(v - w.z) > .115 || (w.side > 0 ? u > tip + .1 : u < tip - .1)); if (s.U.length < n && !w.wiped) { w.wiped = 1; o.loud(.3); kit.tone(180, 0, .15, .12); say('It wiped your line. Go back over it, do not lift.'); } if (s.pen && s.ph === 'draw' && Math.hypot(s.pen[0] - tip, s.pen[1] - w.z) < .13) finish('cat'); }
      if (w.t > 1.7) s.paw = null; },
    end() { leave(); }
  };
}
