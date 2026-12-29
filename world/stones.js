// Stack the warm stones. Every stone stays where it lands, and the tower falls when its weight hangs over an edge. Moved here from the Massage room.
import {T, W, PI, at, box, cyl, sph, tor, limb, G, canvas, lit, dyn, disc, flat, ease, view, note, tell, count, WOOD, DARK, BRASS, STONE} from './gparts.js';
import {hooks, store} from './shops.js';
export const DISH = [2.4, 1.2]; const TOP = .56, YAW = Math.atan2(9.5, 17), U = [Math.cos(YAW), -Math.sin(YAW)];     // stones swing across the screen
const PEB = new T.SphereGeometry(1, 40, 28), pebble = (r, h, c) => { const m = sph(1, c); m.geometry = PEB; m.scale.set(r, h, r * .84); return m; };
const MAX = 20, COL = ['#6B6662', '#8B857E', '#5F5A57', '#A39C93', '#77716C'], ROCK = '#4E4B49';
const size = n => [Math.max(.21, .46 - n * .032), Math.max(.066, .1 - n * .004)];
const place = (m, x, y, z = 0) => m.position.set(DISH[0] + U[0] * x - U[1] * -z, y, DISH[1] + U[1] * x + U[0] * z);
export const best = () => store.get('stones', 0);

export function build(g) {
  const sand = canvas(512, 512, x => { x.fillStyle = '#F2E7CF'; x.fillRect(0, 0, 512, 512); x.lineWidth = 4; for (let r = 40; r < 256; r += 17) { x.strokeStyle = r % 2 ? '#DCCBA6' : '#E2D3B2'; x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); } });
  g.add(at(G(cyl(.66, .62, .44, DARK, {}, 48), Array.from({length: 26}, (_, i) => at(cyl(.07, .07, .42, WOOD, {}, 8), Math.cos(i * PI / 13) * .63, .01, Math.sin(i * PI / 13) * .63)), at(cyl(.76, .76, .06, WOOD, {}, 48), 0, .43, 0), at(flat(tor(.74, .03, BRASS)), 0, .49, 0)), DISH[0], .05, DISH[1]), at(flat(disc(.71, lit(sand)), -PI / 2), DISH[0], TOP - .015, DISH[1]));
  const pile = dyn(G()), rest = dyn(G([[.44, .1, '#5A5653'], [.35, .085, '#6B6662'], [.26, .075, ROCK]].map(([r, h, c], i) => at(pebble(r, h, c), [0, .03, -.02][i], [.09, .26, .41][i], 0, i)))); g.add(pile, at(rest, DISH[0], TOP, DISH[1]));
  // a bowl of hot water keeps the next ones warm
  const hot = G(cyl(.32, .23, .27, STONE), at(flat(tor(.31, .03, BRASS)), 0, .27, 0), [[0, 0, .13], [.13, .09, .11], [-.13, .06, .12], [.02, -.15, .11]].map(([a, b, r], i) => at(pebble(r, .055, ['#5A5653', '#6B6662', ROCK, '#77716C'][i]), a, .27 + (i ? 0 : .045), b, i))); g.add(at(hot, 3.45, .05, .55));
  const steam = [0, 1, 2].map(() => { const p = dyn(new T.Mesh(new T.SphereGeometry(.09, 12, 10), new T.MeshBasicMaterial({color: '#fff', transparent: true, opacity: 0, depthWrite: false}))); g.add(p); return p; });
  let s = null, kit, tm = 0;
  const add = (x, r, h, m = pebble(r, h, COL[s.list.length % 5])) => { place(m, x, s.y + h * .92); if (!m.parent) pile.add(dyn(m)); s.list.push({m, x, r, h, y: s.y + h * .92}); s.y += h * 1.84; };
  const hang = () => { const n = s.list.length, [r, h] = size(n), m = pebble(r, h, COL[n % 5]); pile.add(dyn(m)); s.hand = {m, r, h, t: n % 2 ? PI / 2 : -PI / 2, x: 0}; };
  const start = () => { rest.visible = false; pile.clear(); s = {list: [], n: 0, y: TOP, t: 0, view: s?.view || 0, over: 0, fall: null, note: 'Let go when it is over the middle.'}; const [r, h] = size(0); add(0, r * 1.05, h); hang(); bar(); };
  const bar = () => { kit.talk(`${note(s.n, '')}${s.over ? '<button>Try again</button>' : '<button>Let go</button>'}<button>Step away</button>`, (b, i) => i ? kit.stop() : s.over ? start() : go()); tell(s.note); };
  const go = () => { if (s.over) { if (s.over > .8) start(); return; } if (!s.hand || s.fall) return; s.fall = {...s.hand, v: 0, y: s.y + .62}; s.hand = null; };
  // returns 'land', 'good', 'top' or 'over' in the moment it happens
  function play(dt, calm) {
    dt = Math.min(dt, .05); s.t += dt; let ev = '';
    if (s.hand) { const h = s.hand, q = Math.min(1, s.n / 14); h.t += dt * (1.75 + q * 1.5); h.x = Math.sin(h.t) * (.8 - q * .1); place(h.m, h.x, s.y + .62 + (calm ? 0 : Math.sin(s.t * 3) * .015)); }
    if (s.fall) { const f = s.fall; f.v += 9 * dt; f.y -= f.v * dt; const to = s.y + f.h * .92; if (f.y > to) place(f.m, f.x, f.y);
      else { const under = s.list.at(-1), miss = Math.abs(f.x - under.x) > (under.r + f.r) * .62; s.fall = null; if (!miss) { const dead = Math.abs(f.x - under.x) < .045; add(dead ? under.x : f.x, f.r, f.h, f.m); s.n++; s.note = dead ? 'Right in the middle.' : s.n === 5 ? 'Five. Steady hands.' : s.n === 10 ? 'Ten. Are you doing this for a living?' : s.n === 15 ? 'Fifteen. Nobody breathe.' : Math.abs(f.x - under.x) > under.r * .5 ? 'Oh, that was close.' : 'It holds.'; ev = dead ? 'good' : 'land'; } else { s.list.push({m: f.m, x: f.x, r: f.r, h: f.h, y: to}); }
        // does it hold? the middle of everything above a stone has to stay on that stone
        let bad = miss ? s.list.length - 1 : 0; if (!miss) for (let i = s.list.length - 2; i >= 0 && !bad; i--) { let m = 0, c = 0; for (const p of s.list.slice(i + 1)) { const w = p.r * p.r * p.h; m += w; c += w * p.x; } if (Math.abs(c / m - s.list[i].x) > s.list[i].r * .62) bad = i + 1; }
        if (bad) { if (!miss) s.n--; const below = s.list[bad - 1], d = Math.sign(s.list[bad].x - below.x) || 1; s.down = s.list.splice(bad).map((p, i) => ({...p, d, vx: d * (.5 + i * .28), vy: .3, a: 0, z: 0})); s.over = .001; ev = 'over'; } else if (s.n >= MAX) { s.over = .001; ev = 'top'; } else hang(); } }
    if (s.over) s.over += dt; for (const p of s.down || []) { p.vy -= 8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const f = (Math.abs(p.x) < .74 ? TOP : .05) + p.h; if (p.y < f) { p.y = f; p.vy = p.vy < -1 ? -p.vy * .3 : 0; p.vx *= .72; } p.a -= p.vx * dt * 3.2; place(p.m, p.x, p.y); p.m.rotation.set(0, 0, Math.abs(p.vx) > .05 ? p.a : 0); }
    s.view = ease(s.view, Math.max(0, s.y - TOP - .3), 3, dt);
    if (ev === 'over' || ev === 'top') { const b = best(), n = s.n; if (n > b) store.set('stones', n); s.note = ev === 'top' ? 'Twenty. You beat the house. Go lie down.' : n < 1 ? 'Down on the first one. Happens to everybody.' : n > b ? 'Down it goes. That is your best.' : `Down it goes. Your best is ${b}.`; }
    return ev;
  }
  return {
    get s() { return s; },
    begin(k) { kit = k; start(); k.me.position.set(DISH[0] - U[0] * 1.45 - .45, .05, DISH[1] - U[1] * 1.45 - .2); k.me.rotation.y = PI / 2 - .1; },
    step(dt) { const ev = play(dt, kit.calm); if (!ev) return; const f = [262, 294, 330, 392, 440][s.n % 5] * (1 + Math.floor(s.n / 5) * .5); if (ev === 'land' || ev === 'good') { hooks.did('stones', s.n); kit.clack(520); kit.tone(f, .03, .7, .12); if (ev === 'good') kit.tone(f * 1.5, .1, .8, .1); count(s.n); tell(s.note); } else { if (ev === 'over') [300, 240, 270, 190].forEach((q, i) => setTimeout(() => kit.clack(q), i * 130)); else [523, 659, 784, 1047].forEach((q, i) => kit.tone(q, i * .12, .9, .16)); bar(); } },
    air(dt, calm) { tm += dt; steam.forEach((p, i) => { const q = (tm * .3 + i / 3) % 1; p.material.opacity = calm ? 0 : .3 * Math.sin(q * PI); p.position.set(3.45 + Math.sin(q * 4 + i) * .07, .45 + q * .7, .55); p.scale.setScalar(.5 + q * 1.2); }); },
    down() { go(); }, key(e) { if (e.code !== 'Space' && e.code !== 'Enter') return false; if (!e.repeat) go(); return true; },
    end() { s = null; pile.clear(); rest.visible = true; kit.me.position.set(1.35, .05, 1.85); kit.me.rotation.y = PI * .75; },
    view(tl, tp, a) { const p = a < 1, d = p ? 10.6 : 7.6, y = .95 + (s?.view || 0) - (p ? .35 : .1); view(tl, tp, DISH[0], y, DISH[1], d, .36); }
  };
}
export const about = () => ['Warm stones', best() ? `Your best tower is ${best()}. Can you beat it?` : 'How high can you stack them?', 'Stack the stones', () => hooks.play('stones')];
