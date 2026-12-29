// Puff holds a lot of water. Pump the points at the joints, stroke slowly toward the body, and see on the x-ray where it all goes. A game, not a treatment.
import {T, W, PI, at, box, cyl, sph, tor, limb, G, dyn, flat, ease, clamp, view, hit, note, tell, count, PLUM, WOOD, DARK, BRASS} from './gparts.js';
import {hooks, store} from './shops.js';
export const BED = [.55, -1.95]; const TOP = .72, V = (...p) => new T.Vector3(...p), SCREEN = [2.95, -1.72], EACH = 14, SKIN = '#FBE3D8', XRAY = '#8FB9DC';
// hand to elbow to armpit, foot to knee to groin, and from there to the bladder
const limbs = () => [-1, 1].flatMap(q => [
  {n: 'arm', r: .1, p: [V(.32, .2, q * .82), V(-.04, .22, q * .68), V(-.4, .24, q * .36)], w: [V(-.52, .36, q * .16), V(-.2, .42, q * .05), V(.1, .4, 0)]},
  {n: 'leg', r: .125, p: [V(1.24, .2, q * .38), V(.84, .22, q * .29), V(.44, .24, q * .17)], w: [V(.32, .34, q * .1), V(.2, .4, q * .03), V(.1, .4, 0)]}]);
const on = (p, s, o) => s < .5 ? o.lerpVectors(p[0], p[1], s * 2) : o.lerpVectors(p[1], p[2], s * 2 - 1);
const smile = (q, open) => { const e = open ? sph(.034, '#3a2c24', 1, 1.25, .6) : tor(.04, .011, '#3a2c24', {}, PI); if (!open) e.rotation.z = PI; return at(e, q * .1, .0, .236); };
const face = open => G(sph(.25, SKIN, 1.06, .98, .96), at(sph(.05, '#F2A9A0', 1, .7, .4), -.17, -.075, .19), at(sph(.05, '#F2A9A0', 1, .7, .4), .17, -.075, .19), smile(-1, open), smile(1, open), at(sph(.028, '#C9736B', 1.2, open ? 1.3 : .5, .4), 0, -.1, .238),
  at(sph(.262, '#F4CFDC', 1.08, .62, 1.0), 0, .14, -.05), at(tor(.2, .055, '#FFFDF9'), 0, .15, .02).rotateX(PI / 2 - .25), at(sph(.09, '#F4CFDC', 1.3, .8, 1), .06, .31, -.02));

export function build(g) {
  const [X, Z] = BED, root = dyn(G()); g.add(at(root, X, TOP, Z));
  g.add(at(G([-1.1, 1.1].map(x => [-.72, .72].map(z => at(cyl(.06, .05, .4, DARK), x, 0, z))), at(box(2.76, .13, 1.96, WOOD, .05), 0, .36, 0), at(box(2.66, .2, 1.86, '#FFFDF9', .09), 0, .46, 0), at(box(.5, .12, 1.0, '#E7D6EC', .06), -.95, .6, 0)), X, .05, Z));
  // the folding screen, and what is behind it
  g.add(at(G([-.36, 0, .36].map((x, i) => at(G(box(.38, 1.02, .035, WOOD, .01), at(box(.32, .92, .045, '#F3E3EA', .01), 0, .05, 0), at(sph(.07, '#C9A6D0', 1, 1, .3), 0, .55, .03), at(sph(.04, '#8FC3C6', 1, 1, .4), .07, .38, .03)), x, 0, i % 2 ? .05 : 0, i % 2 ? 0 : (i ? .22 : -.22)))), SCREEN[0], .05, SCREEN[1]),
    at(G(cyl(.17, .13, .3, '#FFFDF9'), at(cyl(.21, .17, .1, '#FFFDF9'), 0, .28, 0), at(flat(tor(.17, .035, '#E7D6EC')), 0, .39, 0), at(box(.42, .42, .17, '#FFFDF9', .04), 0, .34, -.24), at(cyl(.025, .025, .02, BRASS), 0, .76, -.24)), SCREEN[0], .05, -2.55));
  // Puff, lying down
  const skin = new T.MeshLambertMaterial({color: SKIN, transparent: true}), towel = new T.MeshLambertMaterial({color: '#E9B9CB', transparent: true}), use = (m, o) => { o.traverse(q => { if (q.isMesh) { q.material = m; } }); return o; }, inner = dyn(G()), puff = dyn(G());
  const head = at(face(0), -.86, .27, 0); head.rotation.set(-PI / 2 + .15, PI / 2, 0, 'YXZ'); const head2 = at(face(1), -.86, .27, 0); head2.rotation.copy(head.rotation); head2.visible = false;
  const belly = use(skin, at(sph(.4, SKIN, 1.42, .74, 1.02), -.08, .27, 0)), wrap = use(towel, at(sph(.36, SKIN, .62, .8, 1.12), .36, .25, 0)); puff.add(head, head2, belly, wrap); root.add(puff, inner);
  const L = limbs().map((l, k) => { const seg = [0, 1].map(i => use(skin, limb(l.p[i].toArray(), l.p[i + 1].toArray(), l.r, SKIN))), tip = use(skin, at(sph(l.r * 1.12, SKIN, l.n === 'leg' ? .8 : 1.15, l.n === 'leg' ? 1.25 : .8, 1), ...l.p[0].toArray())); puff.add(...seg, tip);
    inner.add(...[0, 1].map(i => { const b = limb(l.p[i].clone().lerp(l.p[i + 1], .1).toArray(), l.p[i].clone().lerp(l.p[i + 1], .9).toArray(), .024, '#fff'); b.material = bone; b.castShadow = false; return b; }));
    const line = new T.CatmullRomCurve3([l.p[2], ...l.w]), tube = new T.Mesh(new T.TubeGeometry(line, 24, .011, 6), vein); inner.add(tube);
    const gates = [1, 2].map(i => { const m = new T.Mesh(new T.SphereGeometry(.052, 20, 14), new T.MeshBasicMaterial({color: '#69B27B', toneMapped: false})), ring = new T.Mesh(new T.TorusGeometry(.105, .012, 8, 36), new T.MeshBasicMaterial({color: '#3F8F5B', toneMapped: false, transparent: true})); flat(ring); const y = .24 + l.r * 1.9; at(m, l.p[i].x, y, l.p[i].z); at(ring, l.p[i].x, y, l.p[i].z); puff.add(m, ring); return {m, ring, x: l.p[i].x, z: l.p[i].z, open: 0, taps: 0, pop: 0}; });
    return {...l, seg, tip, line, gates, fat: [1, 1], idle: 0, k}; });
  inner.add(...Array.from({length: 5}, (_, i) => { const r = new T.Mesh(new T.TorusGeometry(.2 - Math.abs(i - 1.5) * .018, .014, 8, 24, PI * 1.5), bone); r.rotation.set(0, PI / 2, -PI * .25); return at(r, -.46 + i * .1, .25, 0); }), (() => { const s = limb([-.6, .14, 0], [.36, .14, 0], .024, '#fff'); s.material = bone; s.castShadow = false; return s; })());
  const blad = new T.Mesh(new T.SphereGeometry(1, 24, 18), new T.MeshBasicMaterial({color: '#F4C64E', toneMapped: false, transparent: true, opacity: .92})); inner.add(at(blad, .1, .36, 0));
  const wet = new T.InstancedMesh(new T.SphereGeometry(.036, 12, 10), new T.MeshBasicMaterial({color: '#3E8FD0', toneMapped: false}), EACH * 4); wet.frustumCulled = false; inner.add(dyn(wet));
  // Puff on two short legs
  const up = dyn(G()), body = at(sph(.3, SKIN, 1, 1.12, .92), 0, .52, 0), cloth = at(sph(.31, '#E9B9CB', 1.04, .55, .97), 0, .34, 0), uh = at(face(1), 0, 1.04, .02), uh0 = at(face(0), 0, 1.04, .02), legs = [-1, 1].map(q => at(G(limb([0, 0, 0], [0, -.2, 0], .085, SKIN), at(sph(.1, SKIN, 1, .6, 1.4), 0, -.24, .04)), q * .13, .27, 0)), arms = [-1, 1].map(q => at(G(limb([0, 0, 0], [q * .1, -.26, .05], .07, SKIN)), q * .27, .7, 0)); up.add(body, cloth, uh, uh0, ...legs, ...arms); up.visible = false; g.add(up);
  let kit, s = null, flow = null, tm = 0; const O = new T.Object3D(), A = V(), B = V();
  const look = () => { const x = s?.xray; skin.color.set(x ? XRAY : SKIN); skin.opacity = x ? .3 : 1; skin.depthWrite = !x; towel.opacity = x ? .16 : 1; towel.depthWrite = !x; inner.visible = !!x; for (const l of L) for (const q of l.gates) q.m.visible = q.ring.visible = !!s; };
  const fresh = () => ({phase: 'rub', xray: true, done: 0, full: 0, t: 0, down: null, wig: 0, hush: 0, drops: L.flatMap((l, k) => Array.from({length: EACH}, (_, i) => ({k, s: i < 9 ? .03 + i * .05 : .55 + (i - 9) * .08, a: i * 2.4, r: .25 + (i * 7 % 10) / 13, go: -1, out: false})))});
  const bar = () => { if (s.phase === 'rub') kit.talk(`${note(pct(), '')}<button>${s.xray ? 'Skin' : 'X-ray'}</button><button>Step away</button>`, (b, i) => { if (i) return kit.stop(); s.xray = !s.xray; look(); bar(); }); else if (s.phase === 'end') kit.talk(`${note('', '')}<button>Next guest, please</button><button>Step away</button>`, (b, i) => i ? kit.stop() : start()); else kit.talk(note(s.phase === 'pee' ? '0.0 L' : '', '')); tell(s.say); };
  const pct = () => Math.floor(s.done / (EACH * 4) * 100) + '%';
  const say = (t, hold = 0) => { if (s.hush > 0 && !hold) return; s.say = t; s.hush = hold; tell(t); };
  look();
  const start = () => { s = fresh(); for (const l of L) { l.idle = 0; l.gates.forEach(q => { q.open = q.taps = q.pop = 0; }); } root.visible = true; up.visible = false; head.visible = true; head2.visible = false; look(); s.say = 'Pump the green points three times, then stroke slowly toward the body.'; bar(); };
  const local = ray => { const p = hit(ray, TOP + .24); return p && [p.x - X, p.z - Z]; };
  const near = ([x, z]) => { let b = null; for (const l of L) for (const i of [0, 1]) { const a = l.p[i], c = l.p[i + 1], dx = c.x - a.x, dz = c.z - a.z, u = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1), d = Math.hypot(x - a.x - dx * u, z - a.z - dz * u); if (d < .23 && (!b || d < b.d)) b = {l, t: (i + u) / 2, d}; } return b; };
  const shut = (l, i) => l.gates[i].open <= 0;
  // carry the water that is under the hand, but never through a closed point
  const carry = (l, t, d) => { let n = 0; for (const w of s.drops) { if (w.k !== l.k || w.out || w.go >= 0 || w.s < t - .13 || w.s > t + .07) continue; const lo = w.s < .5 ? 0 : .5, hi = w.s < .5 ? (shut(l, 0) ? .475 : 1) : 1; w.s = clamp(w.s + d, w.s < .5 ? .01 : lo + .01, hi); n++; } return n; };
  const poke = k => { s.wig = 1; [660, 880, 740].forEach((f, i) => kit.tone(f, i * .06, .09, .06)); };
  const way = [[1.55, -.68], [2.12, -1.0], [2.2, -2.0], [SCREEN[0], -2.12]];
  return {
    L, get s() { return s; }, finish() { s.drops.forEach(w => { if (!w.out && w.go < 0) w.go = 0; }); },
    begin(k) { kit = k; start(); k.me.position.set(X - .1, .05, Z + 1.3); k.me.rotation.y = PI; k.me.visible = false; flow = k.rub(520, .8); },
    down(ray, e) { if (s.phase !== 'rub') return; const p = local(ray); if (!p) return;
      for (const l of L) for (const q of l.gates) if (Math.hypot(q.x - p[0], q.z - p[1]) < .15) { q.pop = 1; if (q.open > 0) { q.open = Math.min(7, q.open + .6); } else if (++q.taps >= 3) { q.taps = 0; q.open = 5.5; kit.tone(523, 0, .4, .1); kit.tone(784, .08, .5, .1); say('Open. Now stroke, slowly.', .8); } kit.tone(196 + q.taps * 30, 0, .12, .16); }
      const n = near(p); s.down = {p, n, at: e.timeStamp || performance.now()}; if (!n && Math.hypot(p[0] + .86, p[1]) < .3) { poke(); say('That is the face. Puff likes it, but it does not help.', 1.5); } else if (!n && Math.abs(p[0] + .05) < .4 && Math.abs(p[1]) < .32) { poke(); say('Belly later. Start at the hands and feet.', 1.5); } },
    move(ray, e) { if (!s.down || s.phase !== 'rub') return; const p = local(ray); if (!p) return; const n = near(p), o = s.down.n, now = e.timeStamp || performance.now(), dt = Math.max(.001, (now - s.down.at) / 1000); if (n && o && n.l === o.l) { const d = n.t - o.t; if (Math.abs(d) < .004) return; n.l.idle = 0; s.v = ease(s.v || 0, d / dt, 12, Math.min(.1, dt)); if (Math.abs(s.v) > 3.6) { if (s.wig < .2) poke(); say('Hihihi! Too fast, that tickles.', 1.2); } else if (d > 0) { const c = carry(n.l, o.t, d); s.loud = .1; if (c) { const j = n.t < .52 ? 0 : 1; if (n.t > (j ? .9 : .4) && n.t < (j ? 1 : .5) && shut(n.l, j)) say(j ? (n.l.n === 'arm' ? 'The armpit is closed. Tap it three times.' : 'The hip is closed. Tap it three times.') : (n.l.n === 'arm' ? 'The elbow is closed. Tap it three times.' : 'The knee is closed. Tap it three times.')); else say('Yes. Look at it go.'); } } else { carry(n.l, o.t, d * .6); if (d < -.01) say('Other way. Always toward the body.'); } } s.down = {p, n, at: now}; },
    up() { s.down = null; s.v = 0; },
    step(dt) {
      s.t += dt; s.hush = Math.max(0, s.hush - dt); s.wig = Math.max(0, s.wig - dt * 1.6); s.loud = (s.loud || 0) * Math.exp(-6 * dt);
      if (s.phase === 'rub' || s.phase === 'full') {
        flow?.set(s.loud);
        for (const l of L) { l.idle += dt; l.gates.forEach((q, i) => { if (q.open > 0) q.open -= dt; q.pop = Math.max(0, q.pop - dt * 4); const o = q.open > 0; q.m.material.color.set(o ? '#B7F29A' : '#69B27B'); q.m.scale.setScalar(1 + (o ? .35 : 0) + q.pop * .5); q.ring.scale.setScalar(o ? 1.15 + Math.sin(s.t * 7) * .1 : 1 + q.pop * .4); q.ring.material.opacity = o ? 1 : .55 + (kit.calm ? 0 : Math.sin(s.t * 2.6 + i + l.k) * .3); }); }
        const c = L.map(() => [0, 0]);
        s.drops.forEach((w, i) => { const l = L[w.k]; if (w.out) { O.scale.setScalar(0); O.updateMatrix(); wet.setMatrixAt(i, O.matrix); return; }
          if (w.go >= 0) { w.go += dt / 1.3; if (w.go >= 1) { w.out = true; s.done++; s.full = s.done / (EACH * 4); count(pct()); kit.tone(500 + s.done * 9, 0, .12, .05); } l.line.getPoint(Math.min(1, w.go), A); O.position.copy(A); O.scale.setScalar(1); }
          else { const j = w.s < .5 ? 0 : 1, lim = j ? 1 : .5; if (l.gates[j].open > 0 && w.s > lim - .14) w.s += dt * .2; else if (l.idle > 2 && w.s > j * .5 + .03) w.s -= dt * .008; if (w.s >= .985 && l.gates[1].open > 0) w.go = 0; w.s = Math.min(w.s, 1); c[w.k][w.s < .5 ? 0 : 1]++; on(l.p, w.s, A); const r = l.r * l.fat[j] * .72 * w.r; A.y += Math.sin(w.a) * r + (kit.calm ? 0 : Math.sin(s.t * 2 + i) * .006); const h = i % 2 ? 1 : -1; A.z += Math.cos(w.a) * r; A.x += h * r * .3; O.position.copy(A); O.scale.setScalar(1); }
          O.updateMatrix(); wet.setMatrixAt(i, O.matrix); }); wet.instanceMatrix.needsUpdate = true;
        const shake = s.wig > 0 && !kit.calm ? Math.sin(s.t * 42) * .02 * s.wig : 0; puff.position.z = inner.position.z = shake; head.rotation.z = shake * 6;
        L.forEach((l, k) => { [0, 1].forEach(j => { l.fat[j] = ease(l.fat[j], .78 + .98 * Math.min(1.2, c[k][j] / 9), 5, dt); l.seg[j].scale.set(l.fat[j], 1, l.fat[j]); }); const f = .85 + .3 * l.fat[0]; l.tip.scale.set(l.n === 'leg' ? .8 * f : 1.15 * f, l.n === 'leg' ? 1.25 * f : .8 * f, f); });
        blad.scale.setScalar(.045 + .15 * s.full + (s.full > .8 && !kit.calm ? Math.sin(s.t * 9) * .008 : 0)); belly.scale.y = .74 + s.full * .16;
        if (s.phase === 'rub' && s.done === EACH * 4) { s.phase = 'full'; s.t = 0; s.say = 'All of it arrived. Oh. Puff is wide awake.'; bar(); head.visible = false; head2.visible = true; kit.tone(880, 0, .15, .12); kit.tone(1175, .16, .3, .12); }
        if (s.phase === 'full' && s.t > 2.2) { s.phase = 'run'; s.t = 0; s.wide = 1; root.visible = false; up.visible = true; s.say = 'Excuse me. Excuse me. Coming through.'; bar(); }
        return; }
      const fat = 1 + .5 * s.wide, W2 = fat; body.scale.set(fat, 1.12, .92 * fat); cloth.scale.set(1.04 * W2, .55, .97 * W2); arms.forEach((a, i) => { a.position.x = (i ? 1 : -1) * .27 * fat; }); uh.visible = s.phase !== 'end' && !(s.phase === 'pee' && s.t > .8); uh0.visible = !uh.visible;
      const go = (pts, sp) => { let d = s.t * sp; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, e] = pts[i + 1], l = Math.hypot(c - a, e - b); if (d < l) { const k = d / l; up.position.set(a + (c - a) * k, .1 + (kit.calm ? 0 : Math.abs(Math.sin(s.t * sp * 6)) * .05), b + (e - b) * k); const q = Math.atan2(c - a, e - b), df = ((q - up.rotation.y + PI * 3) % (2 * PI)) - PI; up.rotation.y += df * Math.min(1, dt * 10); up.rotation.z = kit.calm ? 0 : Math.sin(s.t * sp * 6) * .11; legs.forEach((m, j) => { m.rotation.x = Math.sin(s.t * sp * 6 + j * PI) * .7; }); return false; } d -= l; } up.rotation.z = 0; legs.forEach(m => { m.rotation.x = 0; }); return true; };
      if (s.phase === 'run') { if (s.t < .05) up.position.set(way[0][0], .1, way[0][1]); if (go(way, 1.75)) { s.phase = 'pee'; s.t = 0; up.rotation.y = .3; s.say = 'Please talk among yourselves.'; bar(); s.jet = kit.rub(2700, 1.4); } if (!kit.calm && Math.floor(s.t * 5) !== s.tick) { s.tick = Math.floor(s.t * 5); kit.tone(s.tick % 2 ? 260 : 310, 0, .07, .07, 'triangle'); } }
      else if (s.phase === 'pee') { const k = clamp((s.t - .8) / 7, 0, 1); s.wide = 1 - k; const v = (4.7 * k).toFixed(1) + ' L'; count(v); s.jet.set(k > 0 && k < 1 ? .1 + Math.sin(s.t * 11) * .03 : 0); if (k > .45 && s.say !== 'Still going.') { s.say = 'Still going.'; tell(s.say); } if (s.t > 8.3 && !s.flush) { s.flush = 1; s.jet.stop(); const f = kit.rub(420, .5); f.set(.3); setTimeout(() => f.stop(), 1300); } if (s.t > 9.8) { s.phase = 'back'; s.t = 0; s.say = 'Four point seven liters.'; tell(s.say); } }
      else if (s.phase === 'back') { if (go([...way].reverse().concat([[1.75, -.35]]), 1.15)) { s.phase = 'end'; s.t = 0; up.rotation.y = .5; const n = store.get('puff', 0) + 1; store.set('puff', n); hooks.did('lymph', 1); s.say = n > 1 ? 'Light as a feather again. Puff says: same time next week.' : 'Look at that. Puff has ankles.'; bar(); kit.burst(); [523, 659, 784, 1047].forEach((f, i) => kit.tone(f, i * .1, .9, .14)); } }
      else if (s.phase === 'end') { up.position.y = .1 + (kit.calm ? 0 : Math.abs(Math.sin(s.t * 5)) * .09 * Math.max(0, 1 - s.t / 4)); arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (s.t < 4 ? 2.2 : .1); }); } },
    end() { flow?.stop(); s.jet?.stop(); flow = null; arms.forEach(a => { a.rotation.z = 0; }); s = null; root.visible = true; up.visible = false; head.visible = true; head2.visible = false; look(); kit.me.position.set(X + .3, .05, Z + 1.35); kit.me.rotation.y = PI; },
    view(tl, tp, a) { const p = a < 1; if (s && !['rub', 'full'].includes(s.phase)) return view(tl, tp, p ? (s.phase === 'end' ? 1.8 : 2.3) : 1.9, p ? .1 : .5, -1.5, p ? 11.5 : 7.6, .42, .35); if (p) return view(tl, tp, X + .62, TOP, Z, Math.max(7, 2.15 / (.536 * a)), 1.08, PI / 2); view(tl, tp, X, TOP - .05, Z + .28, Math.max(5, 3.1 / (.536 * a)), 1.02, 0); }
  };
}
const bone = new T.MeshBasicMaterial({color: '#F6FBFF', toneMapped: false}), vein = new T.MeshBasicMaterial({color: '#79BE8B', toneMapped: false});
export {SCREEN};
export const about = () => ['Puff', store.get('puff', 0) ? 'Swollen again. It was the ramen.' : 'Puff holds a lot of water. You have two hands.', 'Give the massage', () => hooks.play('lymph')];
