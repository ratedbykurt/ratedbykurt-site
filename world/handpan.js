// The handpan: a steel shell on your lap, one deep note in the middle and eight around it. It plays a melody, you play it back, and every round it grows by a note.
import {T, W, PI, at, box, cyl, sph, tor, limb, G, canvas, basic, dyn, flat, ease, clamp, view, note, tell, count, PLUM, WOOD, DARK, BRASS, ROSE, CREAM} from './gparts.js';
import {hooks, store} from './shops.js';
export const SEAT = [.6, -2.0], GONG = [2.95, -2.3]; const [X, Z] = SEAT, R = .58, MAX = 20, LAP = .8, FLOOR = .5, V = (...p) => new T.Vector3(...p);
// D minor, the way most handpans are tuned: any order sounds good
const HZ = [146.83, 220, 233.08, 261.63, 293.66, 329.63, 349.23, 392, 440], COL = ['#FFE3A0', '#F2A48E', '#F6BE72', '#EBDC7C', '#A6D68A', '#86D3C2', '#98CAEE', '#B9A6EC', '#F0A3CB'];
const top = r => .19 * Math.sqrt(Math.max(0, 1 - (r / R) ** 2.3));
// low notes close to the player, then up in zigzag, like on a real one
const FIELD = [[0, 0, .15], ...[[-.36, -1], [.36, -1], [-1.13, -1], [1.13, -1], [-1.95, -1], [1.95, -1], [-2.78, -1], [2.78, -1]].map(([a]) => [Math.sin(a) * .365, -Math.cos(a) * .365, .118])];
export const best = () => store.get('pan', 0);
const gap = n => Math.max(.3, .64 - n * .022);
// the next note: mostly a small step, sometimes a jump, never three times the same
const grow = a => { let k; do { const l = a.at(-1) ?? 4; k = Math.random() < .14 ? 0 : clamp((l || 3) + [-3, -2, -2, -1, -1, 1, 1, 2, 2, 3][Math.random() * 10 | 0], 1, 8); } while (k === a.at(-1) && (k === a.at(-2) || Math.random() < .7)); return [...a, k]; };

export function build(g) {
  const root = dyn(G()), pan = dyn(G()), O = V(), U = V(0, 1, 0); g.add(at(root, X, .05, Z));
  g.add(at(G(cyl(1.12, 1.12, .03, ROSE, {}, 64), at(flat(tor(1.1, .02, BRASS)), 0, .025, 0), cyl(.74, .78, .22, PLUM, {}, 56), at(cyl(.76, .74, .06, '#8A6880', {}, 56), 0, .2, 0), at(flat(tor(.76, .018, BRASS)), 0, .2, 0)), X, .05, Z + .22));
  // a gong in the corner. It has an opinion when you miss
  const gong = dyn(G(at(sph(.52, BRASS, 1, 1, .09), 0, -.62, 0), at(sph(.15, '#E6C987', 1, 1, .5), 0, -.62, .03), at(tor(.5, .028, '#A9823F'), 0, -.62, .0), limb([-.26, -.17, 0], [-.26, .02, 0], .012, DARK), limb([.26, -.17, 0], [.26, .02, 0], .012, DARK)));
  g.add(at(G([-.72, .72].map(x => [at(cyl(.045, .05, 1.62, WOOD), x, 0, 0), at(box(.12, .08, .62, DARK, .03), x, 0, 0)]), limb([-.86, 1.6, 0], [.86, 1.6, 0], .05, WOOD), at(gong, 0, 1.55, 0)), GONG[0], .05, GONG[1], -.25));
  // the shell
  const steel = new T.MeshPhongMaterial({color: '#4F7680', specular: '#54706F', shininess: 46}), pts = Array.from({length: 25}, (_, i) => new T.Vector2(i / 24 * R, top(i / 24 * R)));
  const shell = new T.Mesh(new T.LatheGeometry([...pts].reverse(), 64), steel), under = new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(p.x, -p.y * .95)), 64), steel); steel.side = T.DoubleSide; shell.castShadow = under.castShadow = shell.receiveShadow = true;
  pan.add(shell, under, flat(tor(R, .026, '#C79A6B')));
  const halo = canvas(128, 128, x => { const q = x.createRadialGradient(64, 64, 4, 64, 64, 64); q.addColorStop(0, '#FFFFFFFF'); q.addColorStop(.45, '#FFFFFF88'); q.addColorStop(1, '#FFFFFF00'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); });
  const F = FIELD.map(([x, z, r], i) => { const d = Math.hypot(x, z), y = top(d), n = V(x, 0, z).normalize().multiplyScalar(i ? (top(d - .01) - top(d + .01)) / .02 : 0).add(U).normalize(), f = G(), rim = new T.Mesh(new T.SphereGeometry(r, 32, 16), new T.MeshPhongMaterial({color: '#6E98A0', specular: '#5E7A78', shininess: 60})), eye = new T.Mesh(new T.SphereGeometry(r * (i ? .56 : .7), 28, 14), new T.MeshBasicMaterial({color: COL[i], toneMapped: false})), lamp = new T.Mesh(new T.PlaneGeometry(r * 4.6, r * 4.6), basic(halo, {transparent: true, depthWrite: false, opacity: 0, color: COL[i], blending: T.AdditiveBlending})), ring = new T.Mesh(new T.TorusGeometry(r, .008, 6, 40), new T.MeshBasicMaterial({color: COL[i], toneMapped: false, transparent: true, opacity: 0, depthWrite: false}));
    rim.scale.set(1, i ? .16 : .3, 1); eye.scale.set(1, i ? .16 : .36, 1); eye.position.y = i ? .014 : .034; flat(lamp, -PI / 2).position.y = .06; flat(ring).position.y = .05; f.add(rim, eye, lamp, ring); f.position.set(x, y, z); f.quaternion.setFromUnitVectors(U, n); pan.add(f); return {f, eye, lamp, ring, n, x, z, r, on: 0, wave: 9, c: new T.Color(COL[i]), dim: new T.Color(COL[i]).lerp(new T.Color('#5F8790'), .16)}; });
  dyn(pan); root.add(at(pan, 0, FLOOR, .24)); pan.rotation.x = .1;
  // two arms that follow the melody
  const SKIN = '#D9A886', stick = r => { const m = cyl(r, r, 1, SKIN, {}, 14); m.geometry.translate(0, -.5, 0); return m; }, join = (m, a, b) => { m.position.copy(a).lerp(b, .5); m.scale.y = a.distanceTo(b); m.quaternion.setFromUnitVectors(U, O.copy(b).sub(a).normalize()); };
  const arms = [-1, 1].map(q => { const a = {q, up: stick(.068), low: stick(.058), elbow: sph(.066, SKIN), hand: sph(.082, SKIN, 1, .62, 1.25), s: V(q * .25, 1.15, -.03), e: V(), p: V(q * .5, .95, .5), to: V(), rest: V(q * .52, LAP + .1, .5), tap: 9}; const k = dyn(G(a.up, a.low, a.elbow, a.hand)); a.k = k; k.visible = false; root.add(k); return a; });
  let kit, s = null, who = null, side = 1, sway = 0, tm = 0;
  F.forEach(f => f.eye.material.color.copy(f.dim));
  const sound = (i, v = 1) => { const f = HZ[i], t = kit.tone; t(f, 0, 2.6, .26 * v); t(f * 1.004, .004, 2.2, .07 * v); t(f * 2, 0, 1.6, .12 * v); t(f * 3, 0, 1.0, .05 * v); t(88, 0, .07, .13 * v); };
  const strike = (i, v = 1) => { const f = F[i]; f.on = 1; f.wave = 0; sound(i, v); side = i ? Math.sign(f.x) || 1 : -side; const a = arms[side < 0 ? 0 : 1]; a.tap = 0; a.i = i; };
  const bar = () => { const B = {over: ['Try again', 'Just play', 'Step away'], free: ['Play the melody', 'Step away']}[s.phase] || ['Just play', 'Step away']; kit.talk(`${note(s.phase === 'free' ? '' : s.n, '')}${B.map(b => `<button>${b}</button>`).join('')}`, (b, i) => { const k = B[i]; if (k === 'Step away') kit.stop(); else if (k === 'Just play') { s.phase = 'free'; s.say = 'Play whatever you like. It always fits.'; bar(); } else start(); }); tell(s.say); };
  const say = t => { s.say = t; tell(t); };
  const listen = (wait, t) => { s.phase = 'listen'; s.i = 0; s.t = -wait; say(t); };
  const start = () => { s = {seq: grow(grow([])), n: 0, i: 0, t: 0, chance: 1, phase: 'listen', say: ''}; bar(); listen(1, 'Listen first.'); };
  function press(i) {
    if (!s) return; if (s.phase === 'free') return strike(i); if (s.phase !== 'play') return; strike(i);
    if (s.seq[s.i] !== i) { kit.clack(150); if (s.chance > 0) { s.chance--; listen(1.3, 'That was another note. Listen once more.'); return; }
      const b = best(), n = s.n; if (n > b) store.set('pan', n); s.phase = 'over'; sway = 1; [98, 147.5, 196.6, 262].forEach((f, j) => kit.tone(f, .25, 3.4 - j * .5, [.3, .13, .08, .04][j])); s.say = n < 1 ? 'The gong says no. Everybody starts like this.' : n > b ? 'The gong ends it. That is your best.' : `The gong ends it. Your best is ${b}.`; bar(); return; }
    if (++s.i < s.seq.length) return;
    s.n = s.seq.length; count(s.n); hooks.did('pan', s.n);
    if (s.n >= MAX) { if (s.n > best()) store.set('pan', s.n); s.phase = 'over'; s.say = 'Twenty notes. Somebody get you a stage.'; bar(); kit.burst(); [0, 2, 4, 6, 8].forEach((q, j) => setTimeout(() => s && strike(q, .7), 500 + j * 130)); return; }
    s.seq = grow(s.seq); listen(1.15, s.n === 5 ? 'Five. You have good ears.' : s.n === 8 ? 'Eight. That is a real melody now.' : s.n === 12 ? 'Twelve. Did you take lessons?' : 'Yes. One more note.');
  }
  return {
    get s() { return s; }, press, multi: true,
    begin(k) { kit = k; hooks.quiet(true); who = k.sit(); const ma = sph(.1, k.skin).material; arms.forEach(a => a.k.traverse(o => { if (o.isMesh) o.material = ma; })); at(who, 0, .29, 0); root.add(dyn(who)); arms.forEach(a => { a.k.visible = true; a.p.copy(a.rest); a.tap = 9; }); k.me.position.set(X, .05, Z + .4); k.me.visible = false; start(); },
    down(ray) { const h = ray.intersectObject(shell)[0] || ray.intersectObjects(F.map(f => f.f), true)[0]; if (!h) return; const p = pan.worldToLocal(h.point.clone()); let b = -1, m = 9; F.forEach((f, i) => { const d = Math.hypot(p.x - f.x, p.z - f.z) / f.r; if (d < m) { m = d; b = i; } }); if (m < 1.4) press(b); },
    key(e) { const n = /^(Digit|Numpad)([1-9])$/.exec(e.code); if (n) { if (!e.repeat) press(+n[2] - 1); return true; } return false; },
    step(dt) {
      dt = Math.min(dt, .05); tm += dt; if (s.phase === 'listen') { s.t += dt; const g = gap(s.seq.length); if (s.t >= 0 && s.i < s.seq.length && s.t >= s.i * g) { strike(s.seq[s.i++], .9); } else if (s.i >= s.seq.length && s.t >= (s.i - 1) * g + .5) { s.phase = 'play'; s.i = 0; say('Now you.'); } }
      pan.position.y = ease(pan.position.y, LAP, 6, dt); pan.position.z = ease(pan.position.z, .7, 6, dt); pan.rotation.x = ease(pan.rotation.x, .3, 6, dt);
      if (who && !kit.calm) { who.rotation.z = Math.sin(tm * 1.5) * .025; }
      arms.forEach(a => { a.tap += dt; if (a.tap < .42) { const f = F[a.i]; O.copy(f.n).multiplyScalar(a.tap < .09 ? .05 : .05 + Math.min(.17, (a.tap - .09) * 1.3)).add(f.f.position); O.z -= .09; O.applyEuler(pan.rotation).add(pan.position); a.to.copy(O); } else a.to.copy(a.rest); a.p.lerp(a.to, 1 - Math.exp(-(a.tap < .12 ? 60 : 11) * dt)); a.e.copy(a.s).lerp(a.p, .48); a.e.x += a.q * .17; a.e.y -= .1; join(a.up, a.s, a.e); join(a.low, a.e, a.p); a.elbow.position.copy(a.e); a.hand.position.copy(a.p); });
    },
    air(dt, calm) { F.forEach(f => { if (f.on <= 0 && f.wave > 1) return; f.on = Math.max(0, f.on - dt * 1.7); f.wave += dt * 1.5; const k = f.on * f.on; f.eye.material.color.copy(f.dim).lerp(f.c, Math.min(1, f.on * 3)); f.eye.scale.x = f.eye.scale.z = 1 + k * .45; f.lamp.material.opacity = k * .95; const w = Math.min(1, f.wave); f.ring.visible = !calm && w < 1; f.ring.scale.setScalar(1 + w * 1.5); f.ring.position.y = .05 + w * .16; f.ring.material.opacity = (1 - w) * .8; }); sway = Math.max(0, sway - dt * .3); gong.rotation.x = calm ? 0 : Math.sin(sway * 26) * .22 * sway; },
    end() { hooks.quiet(false); s = null; if (who) root.remove(who); who = null; arms.forEach(a => { a.k.visible = false; }); pan.position.set(0, FLOOR, .24); pan.rotation.x = .1; kit.me.position.set(X + .1, .05, Z + 1.5); kit.me.rotation.y = PI; },
    view(tl, tp, a) { const p = a < 1; view(tl, tp, X, p ? .86 : .93, Z + (p ? .8 : .78), Math.max(4.1, 1.42 / (.536 * a)), p ? .98 : .82, 0); }
  };
}
export const about = () => ['The handpan', best() ? `Your longest melody has ${best()} notes.` : 'Listen to the melody and play it back.', 'Play the handpan', () => hooks.play('pan')];
