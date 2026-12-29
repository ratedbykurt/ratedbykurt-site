// Turn the stone channels until the spring reaches the pool. Later there are two pools, and warm and cold water that must not meet.
import {T, W, PI, at, box, cyl, sph, tor, G, dyn, flat, ease, view, hit, note, tell, count, WOOD, DARK, BRASS} from './gparts.js';
import {hooks, store} from './shops.js';
export const TABLE = [-2.45, 1.25]; const S = 1.44, TOP = .62;
export const LEVELS = [[3, 0, 0, 1, 1], [3, 0, 0, 1, 1], [4, 0, 0, 1, 1], [4, 2, 1, 1, 1], [4, 1, 0, 1, 2], [5, 3, 2, 1, 2], [4, 0, 0, 2, 2], [5, 2, 2, 2, 2], [5, 3, 2, 1, 3], [6, 4, 2, 2, 2], [6, 5, 3, 1, 3], [6, 4, 3, 2, 3]];   // size, rocks, stuck tiles, springs, pools
// sides: 0 north, 1 east, 2 south, 3 west. A tile is a list of open sides
const DX = [0, 1, 0, -1], DZ = [-1, 0, 1, 0], BASE = {I: [0, 2], L: [0, 1], T: [0, 1, 3], X: [0, 1, 2, 3]};
const kind = o => o.length === 4 ? 'X' : o.length === 3 ? 'T' : (o[0] + 2) % 4 === o[1] || (o[1] + 2) % 4 === o[0] ? 'I' : 'L';
const spin = (k, r) => BASE[k].map(d => (d + r) % 4), same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
// every level is built backwards from a solution, always the same one
export function make(lv) {
  const [n, rocks, stuck, springs, pools] = LEVELS[lv];
  for (let seed = lv * 977 + 31; ; seed += 7919) {
    let q = seed; for (let i = 0; i < 5; i++) q = q * 16807 % 2147483647; const R = () => (q = q * 16807 % 2147483647) / 2147483647, pick = a => a[R() * a.length | 0], cell = Array.from({length: n * n}, () => ({o: new Set(), w: -1})), C = (x, z) => x < 0 || z < 0 || x >= n || z >= n ? null : cell[z * n + x];
    const rows = [...Array(n).keys()], mix = a => a.map(x => [R(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]), src = mix(rows).slice(0, springs), out = mix(rows).slice(0, pools).map((z, i) => ({z, w: i % springs})); let ok = true;
    const walk = (x, z, w, tz, room) => { const seen = new Set(), st = []; let left = 4000; const go = (x, z, len) => { if (--left < 0) return false; st.push([x, z]); seen.add(z * n + x); if (x === n - 1 && z === tz && len >= room) return true; for (const d of mix([0, 1, 2, 3])) { const c = C(x + DX[d], z + DZ[d]); if (c && c.w < 0 && !seen.has((z + DZ[d]) * n + x + DX[d]) && go(x + DX[d], z + DZ[d], len + 1)) return true; } st.pop(); seen.delete(z * n + x); return false; }; return go(x, z, 1) ? st : null; };
    const join = (a, b) => { for (let d = 0; d < 4; d++) if (a[0] + DX[d] === b[0] && a[1] + DZ[d] === b[1]) { C(...a).o.add(d); C(...b).o.add((d + 2) % 4); } };
    for (const [i, t] of out.entries()) { let line; if (i < springs) { if (C(0, src[i]).w >= 0) { ok = false; break; } line = walk(0, src[i], i, t.z, n + (n > 3 ? 1 : 0)); if (line) C(0, src[i]).o.add(3); } else { const own = []; cell.forEach((c, k) => { if (c.w === t.w && c.o.size === 2) own.push([k % n, k / n | 0]); }); for (const [x, z] of mix(own)) { for (const d of mix([0, 1, 2, 3])) { const c = C(x + DX[d], z + DZ[d]); if (c && c.w < 0) { line = walk(x + DX[d], z + DZ[d], t.w, t.z, 1); if (line) { line.unshift([x, z]); break; } } } if (line) break; } }
      if (!line) { ok = false; break; } for (let k = 1; k < line.length; k++) join(line[k - 1], line[k]); line.forEach(p => { C(...p).w = t.w; }); C(n - 1, t.z).o.add(1); }
    if (!ok || cell.some(c => c.w >= 0 && c.o.size < 2)) continue;
    const free = mix(cell.map((c, i) => c.w < 0 ? i : -1).filter(i => i >= 0)), used = mix(cell.map((c, i) => c.w >= 0 ? i : -1).filter(i => i >= 0)); if (free.length < rocks) continue;
    const rock = new Set(free.slice(0, rocks)), fix = new Set(used.slice(0, stuck)); let need = 0;
    const tiles = cell.map((c, i) => { if (rock.has(i)) return {k: 'R', r: 0, fix: true}; if (c.w < 0) return {k: R() < .55 ? 'L' : 'I', r: R() * 4 | 0}; const o = [...c.o], k = kind(o), good = [0, 1, 2, 3].filter(r => same(spin(k, r), o)); if (fix.has(i)) return {k, r: good[0], fix: true}; const r = k === 'X' ? 0 : pick([0, 1, 2, 3].filter(r => !good.includes(r))); need += k === 'X' ? 0 : Math.min(...good.map(q => (q - r + 4) % 4)); return {k, r}; });
    if (need < n) continue; return {n, tiles, src: src.map((z, w) => ({z, w})), out, need};
  }
}
// where the water goes right now: distance from each spring, and where two springs meet
export function flow(L) { const {n, tiles} = L, far = tiles.map(() => [-1, -1]), open = (i, d) => { const t = tiles[i]; return t.k !== 'R' && spin(t.k, t.r).includes(d); }; for (const {z, w} of L.src) { const i = z * n; if (!open(i, 3)) continue; far[i][w] = 0; for (const list = [i]; list.length;) { const a = list.shift(), x = a % n, y = a / n | 0; for (let d = 0; d < 4; d++) { const X = x + DX[d], Y = y + DZ[d], b = Y * n + X; if (X < 0 || Y < 0 || X >= n || Y >= n || far[b][w] >= 0 || !open(a, d) || !open(b, (d + 2) % 4)) continue; far[b][w] = far[a][w] + 1; list.push(b); } } }
  const mixed = far.some(f => f[0] >= 0 && f[1] >= 0), got = L.out.map(o => { const i = o.z * n + n - 1; return open(i, 1) && far[i][o.w] >= 0; }); return {far, mixed, got, win: !mixed && got.every(Boolean)}; }

export function build(g) {
  const [X, Z] = TABLE, H = S / 2;
  g.add(at(G([-1, 1].map(a => [-1, 1].map(b => at(cyl(.07, .05, .44, DARK), a * .62, 0, b * .62))), at(box(S + .16, .1, S + .16, WOOD, .03), 0, .4, 0), at(box(S + .06, .05, S + .06, '#A79C95', .01), 0, .49, 0), at(box(.4, .16, S + .02, WOOD, .03), -H - .27, .42, 0), at(box(.4, .16, S + .02, WOOD, .03), H + .27, .42, 0), at(box(.04, .015, S, BRASS, .004), -H - .1, .575, 0), at(box(.04, .015, S, BRASS, .004), H + .1, .575, 0)), X, .05, Z));
  const root = dyn(G()); g.add(at(root, X, TOP, Z)); const mat = c => new T.MeshBasicMaterial({color: c, toneMapped: false}), lam = c => new T.MeshLambertMaterial({color: c});
  const DRY = '#6F625B', WATER = ['#E88D5A', '#55B4DC'], MUD = '#8B7A55', slab = lam('#D9CEC4'), slab2 = lam('#BFB1A6'), stuckM = lam('#B99FC2');
  let kit, s = null, L = null, tiles = [], wet = [], pools = [];
  function lay(lv) {
    root.clear(); L = make(lv); const {n} = L, c = S / n, h = .085; tiles = []; pools = []; wet = [];
    const P = i => [(i % n + .5) * c - H, ((i / n | 0) + .5) * c - H], bx = (w, hh, d, m, x, y, z) => { const b = box(w, hh, d, '#fff', .012); b.material = m; b.position.set(x, y, z); return b; };
    L.tiles.forEach((t, i) => { const [x, z] = P(i), o = dyn(G()); o.position.set(x, 0, z); if (t.k === 'R') o.add(bx(c * .95, .05, c * .95, slab2, 0, -.07, 0), at(sph(c * .3, '#8B857E', 1.15, .72, 1), 0, .03, 0), at(sph(c * .16, '#A9A29A', 1.1, .7, 1), c * .2, .02, c * .2));
      else { const m = mat(DRY), w = c * .24; o.add(bx(c * .95, h, c * .95, t.fix ? stuckM : slab, 0, -.07, 0)); for (const d of BASE[t.k]) o.add(bx(d % 2 ? c * .5 : w, .014, d % 2 ? w : c * .5, m, DX[d] * c * .24, h - .078, DZ[d] * c * .24)); const hub = cyl(w * .56, w * .56, .015, '#fff', {}, 24); hub.material = m; o.add(at(hub, 0, h - .078, 0)); if (t.fix) for (const a of [-1, 1]) for (const b of [-1, 1]) o.add(at(cyl(.012, .012, .012, BRASS, {}, 10), a * c * .38, h - .07, b * c * .38)); o.userData.m = m; o.rotation.y = -t.r * PI / 2; }
      root.add(o); tiles.push({o, t, a: -t.r * PI / 2, col: new T.Color(DRY), lift: 0}); });
    for (const {z, w} of L.src) { const y = (z + .5) * c - H, m = mat(WATER[L.src.length > 1 ? w : 1]); root.add(at(cyl(.12, .14, .1, '#CFC4B3'), -H - .27, -.05, y), at(Object.assign(cyl(.095, .095, .02, '#fff'), {material: m}), -H - .27, .045, y), bx(.17, .03, c * .22, m, -H - .1, -.012, y), at(sph(.05, '#8B857E', 1.2, .7, 1), -H - .36, .05, y - .08)); }
    for (const {z, w} of L.out) { const y = (z + .5) * c - H, m = mat(DRY), l = W.lotus(.16); l.scale.multiplyScalar(.35); root.add(at(cyl(.15, .12, .09, '#CFC4B3'), H + .27, -.05, y), at(Object.assign(cyl(.125, .125, .02, '#fff'), {material: m}), H + .27, .035, y), bx(.17, .03, c * .22, m, H + .1, -.012, y), at(l, H + .27, .05, y), at(flat(tor(.145, .012, L.src.length > 1 ? WATER[w] : BRASS)), H + .27, .042, y)); pools.push({m, l, w, k: 0, col: new T.Color(DRY)}); }
    root.traverse(o => { o.userData.dyn = 1; }); }
  const top = () => store.get('water', 0);
  const start = lv => { s = {lv, turns: 0, t: 0, since: 0, won: 0, f: null}; lay(lv); s.f = flow(L); s.say = lv === 0 ? 'Tap a stone to turn it. Bring the water to the pool.' : lv === 3 ? 'The purple stones are stuck. The gray ones are just rocks.' : lv === 4 ? 'Two pools now. One spring has to fill both.' : lv === 6 ? 'Warm and cold. They must never meet.' : 'Tap a stone to turn it.'; bar(); };
  const bar = () => { const next = s.won && s.lv < LEVELS.length - 1; kit.talk(`${note(s.lv + 1, '')}${next ? '<button>Next level</button>' : ''}${s.lv > 0 && !next ? '<button>Level before</button>' : ''}<button>${s.won ? 'Play it again' : 'Start over'}</button><button>Step away</button>`, b => { const t = b.dataset.k; if (t === 'n') start(s.lv + 1); else if (t === 'b') start(s.lv - 1); else if (t === 'r') start(s.lv); else kit.stop(); }); const B = [...document.querySelectorAll('#talk button')], K = [next && 'n', s.lv > 0 && !next && 'b', 'r', 'x'].filter(Boolean); B.forEach((b, i) => { b.dataset.k = K[i]; }); tell(s.say); };
  const warm = () => L.src.length > 1; const cw = w => WATER[warm() ? w : 1], tmp = new T.Color();
  lay(top() % LEVELS.length); // something to look at from the door
  return {
    get s() { return s; }, get L() { return L; }, turn(i) { return turn(i); },
    begin(k) { kit = k; k.me.visible = false; k.me.position.set(X + 1.15, .05, Z + .4); k.me.rotation.y = -PI / 2; start(Math.min(top(), LEVELS.length - 1)); },
    down(ray) { const p = hit(ray, TOP); if (!p || !s) return; const c = S / L.n, x = Math.floor((p.x - X + H) / c), z = Math.floor((p.z - Z + H) / c); if (x < 0 || z < 0 || x >= L.n || z >= L.n) return; turn(z * L.n + x); },
    step(dt) { s.t += dt; s.since += dt; const {far, mixed} = s.f;
      tiles.forEach((q, i) => { const {o, t} = q; q.lift = Math.max(0, q.lift - dt * 5); o.position.y = q.no > 0 ? Math.sin(q.no * 40) * .006 : Math.sin(q.lift * PI) * .05; if (q.no > 0) q.no -= dt; if (t.k === 'R') return; o.rotation.y = ease(o.rotation.y, q.a, 16, dt); const f = far[i], w = f[0] >= 0 && f[1] >= 0 ? 2 : f[0] >= 0 ? 0 : f[1] >= 0 ? 1 : -1, d = Math.max(...f); tmp.set(w < 0 || s.since < d * .06 ? DRY : w === 2 ? MUD : cw(w)); q.col.lerp(tmp, 1 - Math.exp(-14 * dt)); const m = o.userData.m; m.color.copy(q.col); if (w >= 0 && !kit.calm) m.color.multiplyScalar(1 + Math.sin(s.t * 5 - d * 1.1) * .07); });
      pools.forEach((p, i) => { const on = s.f.got[i] && !mixed && s.since > .06 * L.n; p.k = ease(p.k, on ? 1 : 0, 4, dt); p.m.color.copy(p.col.lerp(tmp.set(on ? cw(p.w) : DRY), 1 - Math.exp(-6 * dt))); p.l.scale.setScalar(.16 * (.35 + .75 * p.k)); });
      if (s.f.win && !s.won && s.since > .5) { s.won = 1; const n = s.lv + 1; if (n > top()) store.set('water', n); hooks.did('water', n); [523, 659, 784, 1047].forEach((f, i) => kit.tone(f, i * .1, .9, .14)); kit.splash(); const best = s.turns <= L.need; s.say = n === LEVELS.length ? 'All twelve. The town should hire you.' : best ? `Solved in ${s.turns} turns. Nobody can do it in fewer.` : `Solved in ${s.turns} turns. It works with ${L.need}.`; if (n === LEVELS.length) kit.burst(); bar(); } },
    end() { s = null; kit.me.position.set(X + 1.35, .05, Z + .35); kit.me.rotation.y = -PI / 2; },
    view(tl, tp, a) { const p = a < 1, d = Math.max(4.3, (S + 1.05) / (.536 * a)); view(tl, tp, X, TOP - (p ? .5 : .16), Z + (p ? .35 : .14), d, 1.1, 0); }
  };
  function turn(i) { const q = tiles[i]; if (!q || s.won) return; if (q.t.fix) { q.no = .3; kit.tone(150, 0, .1, .15, 'triangle'); return tell(q.t.k === 'R' ? 'That is a rock. It stays a rock.' : 'This one is stuck. It is already right.'); } q.t.r = (q.t.r + 1) % 4; q.a -= PI / 2; q.lift = 1; s.turns++; const was = s.f.got.filter(Boolean).length; s.f = flow(L); s.since = 0; kit.clack(300 + (s.turns % 4) * 25); const now = s.f.got.filter(Boolean).length; if (now > was) kit.tone(659, .2, .5, .1); s.say = s.f.mixed ? 'Lukewarm. Nobody wants lukewarm.' : now && now < L.out.length ? 'One pool is full. Now the next one.' : s.turns > L.need * 5 ? 'Take your time. Follow it back from the pool.' : 'Tap a stone to turn it.'; tell(s.say); }
}
export const about = () => { const n = store.get('water', 0); return ['The water table', n >= LEVELS.length ? 'You solved all twelve. The spring is proud.' : n ? `You are on level ${n + 1} of 12.` : 'Turn the stones and bring the spring to the pool.', 'Turn the stones', () => hooks.play('water')]; };
