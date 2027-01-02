// Who you walk as: a person, a cat or a cucumber. All our own shapes.
// Every part is one mesh with the colors in its corners, so a detailed figure costs the phone fewer drawings than the old plain one.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as W from './world.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {tex} from './fx.js';
const {at} = W, PI = Math.PI, V = (...a) => new T.Vector3(...a);
// small parts get few corners, only the big round ones are fine
const G = (...k) => W.G(k.flat(9)), mesh = (g, c) => { const m = W.sph(.01, c); m.geometry.dispose(); m.geometry = g; return m; };
const sph = (r, c, x = 1, y = 1, z = 1) => { const n = r > .2 ? 28 : r > .09 ? 18 : r > .04 ? 12 : 8, m = mesh(new T.SphereGeometry(r, n, n * .7 | 0), c); m.scale.set(x, y, z); return m; };
const limb = (a, b, r, c) => { const m = W.limb(a, b, r, c), n = r > .05 ? 14 : r > .015 ? 8 : 5, L = m.geometry.parameters.length ?? m.geometry.parameters.height; m.geometry.dispose(); m.geometry = new T.CapsuleGeometry(r, L, r > .05 ? 5 : 2, n); return m; };
const box = (w, h, d, c, r) => mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, h / 2.01)).translate(0, h / 2, 0), c);
const ring = (R, r, c, a = PI * 2) => mesh(new T.TorusGeometry(R, r, R > .15 ? 8 : 6, R > .15 ? 36 : a < 6 ? 9 : 16, a), c);
export const KINDS = ['human', 'cat', 'cuke'];
const SKIN = {human: '#D9A886', cat: '#E3A466', cuke: '#4F873D'}, CREAM = '#FFF4E4', INK = '#2E2A26', WHITE = '#FFFDF9';
export const skin = v => SKIN[v.kind] || SKIN.human;
const isMan = v => v.man && skin(v) === SKIN.human;

// many small shapes into one mesh
let mat; const bake = (...k) => { const g = G(...k), out = []; g.updateMatrixWorld(true);
  g.traverse(o => { if (!o.isMesh) return; const a = o.geometry.clone().applyMatrix4(o.matrixWorld), n = a.attributes.position.count, c = o.material.color, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(col, i * 3);
    for (const q in a.attributes) if (q !== 'position' && q !== 'normal') a.deleteAttribute(q); a.setAttribute('color', new T.BufferAttribute(col, 3)); if (!a.index) a.setIndex(Array.from({length: n}, (_, i) => i)); out.push(a); });
  const m = new T.Mesh(mergeGeometries(out), mat ??= tex(new T.MeshLambertMaterial({vertexColors: true}), '')); m.castShadow = m.receiveShadow = true; m.userData.dyn = 1; return m; };
const shape = mesh;
const lathe = (p, c, n = 28) => shape(new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n), c);
const rope = (p, r, c, n = 14) => shape(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => V(...q))), n, r, r > .03 ? 8 : 6), c);
const turn = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
const both = f => [-1, 1].flatMap(q => f(q));
const pale = (c, k = .55) => '#' + new T.Color(c).lerp(new T.Color(WHITE), k).getHexString(), deep = (c, k = .8) => '#' + new T.Color(c).multiplyScalar(k).getHexString();
const arc = ring;

// ---------- heads, around their own middle. shut: eyes closed
const eyes = (x, y, z, shut, s = 1, iris) => both(q => shut ? [at(turn(arc(.042 * s, .011, INK, PI), 0, q * .3, PI), q * x, y + .01, z)]
  : iris ? [at(turn(sph(.066 * s, iris, 1, 1.08, .5), 0, q * .28), q * x, y, z), at(turn(sph(.046 * s, INK, .62, 1.12, .4), 0, q * .28), q * (x + .008), y, z + .024), at(sph(.014, WHITE), q * x + .018, y + .026, z + .046)]
  : [at(turn(sph(.04 * s, INK, .86, 1.2, .5), 0, q * .3), q * x, y, z), at(sph(.0125, WHITE), q * x + .012, y + .019, z + .019)]);
function human(v, shut) { const sk = SKIN.human, man = isMan(v), hr = man ? '#33261F' : '#5A4031', hi = man ? '#46352B' : '#74543F';
  const face = [sph(.27, sk, 1, 1.02, .98), both(q => [at(sph(.055, sk, .6, 1, .8), q * .268, -.01, -.01), at(sph(.05, '#E9A08F', 1, .62, .3), q * .165, -.085, .2), at(turn(sph(.046, hr, 1, .26, .3), 0, q * .35, -q * .12), q * .1, .09, .246)]), eyes(.1, .008, .245, shut), at(sph(.03, '#CF9A77', .9, .85, .9), 0, -.05, .268)];
  const top = at(sph(.29, hr, 1.03, 1, 1), 0, .06, -.055);
  if (man) return bake(face, top, at(sph(.2, hr, 1.06, .52, .62), 0, -.165, .1), at(sph(.085, sk, 1, .42, .5), 0, -.115, .225), at(turn(sph(.034, '#B5655A', 1, .36, .4), 0), 0, -.122, .262),
    // short on the sides, a swept wave on top
    [[-.17, .2, .1, .1, -.5], [-.07, .245, .13, .12, -.3], [.05, .262, .125, .125, -.1], [.165, .225, .09, .105, .3]].map(([x, y, z, r, a], i) => at(turn(sph(r, i % 2 ? hi : hr, 1.15, .68, 1.05), -.35, 0, a), x, y, z)), both(q => at(sph(.055, hr, .5, 1.5, .8), q * .255, -.02, .06)));
  return bake(face, top, at(turn(arc(.046, .0115, '#C2685C', PI), 0, 0, PI), 0, -.1, .255),
    // a parting, two locks beside the face, a low bun with a ribbon and a few loose strands
    [[-.185, .135, .125, .1, 1.0], [-.105, .2, .155, .11, .55], [.03, .225, .15, .115, -.25], [.15, .17, .135, .105, -.85]].map(([x, y, z, r, a], i) => at(turn(sph(r, i % 2 ? hi : hr, 1.25, .58, .75), -.3, 0, a), x, y, z)),
    both(q => at(turn(sph(.06, q > 0 ? hi : hr, .62, 2.0, .8), .05, 0, q * .1), q * .258, -.09, .05)), at(sph(.15, hr, 1.08, .95, 1), 0, .35, -.11), at(sph(.085, hi, 1, .8, 1), .05, .435, -.09), at(turn(ring(.1, .025, '#F2C4B4'), PI / 2 - .25), 0, .262, -.09), rope([[.05, .47, -.1], [.1, .52, -.08], [.15, .49, -.07]], .01, hi)); }
function cat(v, shut) { const f = SKIN.cat, d = '#BE7638', H = sph(.29, f, 1.13, .96, .98), ear = (q, r, h, c, z) => { const m = shape(new T.ConeGeometry(r, h, 20).translate(0, h / 2, 0), c); m.scale.z = .55; return at(turn(m, -.05, 0, -q * .34), q * .175, .175, z); };
  const stripe = (p, r) => rope(p, r, d, 8);
  return bake(H, both(q => [ear(q, .125, .27, f, -.03), ear(q, .078, .19, '#F0A9A0', .025), at(sph(.085, CREAM, 1.05, .78, .8), q * .062, -.105, .228), at(sph(.05, '#F0A08C', 1, .6, .3), q * .222, -.065, .195),
      [-.03, .0, .03].map((y, i) => limb([q * .13, -.1 + y * .6, .265], [q * .4, -.1 + y * 2.3, .2], .0055, WHITE)), [0, 1].map(i => stripe([[q * .318, .03 - i * .085, .07], [q * .3, .025 - i * .085, .135], [q * .262, .012 - i * .085, .187]], .013))]),
    eyes(.118, .028, shut ? .266 : .232, shut, 1, '#8FC06A'), at(sph(.055, CREAM, 1, .7, .8), 0, -.172, .2), at(sph(.03, '#D9737A', 1.2, .8, .8), 0, -.066, .296), both(q => at(turn(arc(.027, .0085, '#8A4B36', PI), 0, 0, PI), q * .027, -.112, .29)),
    stripe([[0, .262, .1], [0, .2, .2], [0, .13, .252]], .016), both(q => stripe([[q * .08, .255, .09], [q * .072, .2, .184], [q * .06, .155, .235]], .0135)), both(q => stripe([[q * .1, .245, -.13], [q * .12, .1, -.262], [q * .1, -.06, -.275]], .018))); }
// the whole cucumber: a tall green body with a face, `down` is how far it goes below the face
function cuke(v, shut, down = .62, wrap) { const c = SKIN.cuke, d = '#3F6E34', l = '#A5CC7C', R = .255, top = .2, tall = .44, k = [];
  const rad = y => y < top ? R : R * Math.pow(Math.max(0, 1 - ((y - top) / tall) ** 2.3), .55), p = []; for (let i = 0; i <= 12; i++) { const y = top + tall * Math.sin(i / 12 * PI / 2); p.push([rad(y), y]); } p[12][0] = 0;
  for (let i = 0; i <= 5; i++) { const a = i / 5 * PI / 2; p.unshift([R * Math.cos(a), -down - Math.sin(a) * .2]); } p[0][0] = 0;
  // pale streaks that run down from the tip, and small bumps
  for (let i = 0; i < 9; i++) { const a = i * PI / 4.5 + .35, s = Math.sin(a), e = Math.cos(a), end = e > .5 ? .16 + i % 2 * .07 : -.05 - i % 3 * .16; k.push(rope([0, 1, 2, 3].map(j => { const y = .6 + (end - .6) * j / 3, r = rad(y) - .006; return [s * r, y, e * r]; }), .0125, l, 9)); }
  for (let i = 0; i < 24; i++) { const a = i * 2.399, y = .42 - i * .755 % 1 * (down + .36); if (Math.cos(a) > .5 && y > -.24 && y < .2) continue; k.push(at(sph(.016, i % 3 ? d : l, 1, 1, .8), Math.sin(a) * rad(y), y, Math.cos(a) * rad(y))); }
  // what is left of the flower
  const T1 = top + tall, f = [at(sph(.034, '#C98F35'), 0, T1, 0), Array.from({length: 5}, (_, i) => { const a = i * PI * .4, m = sph(.052, '#FFD95C', .7, .3, 1.15); m.rotation.order = 'YXZ'; return at(turn(m, -.75, a), Math.sin(a) * .048, T1 + .03, Math.cos(a) * .048); })];
  const m = bake(lathe(p, c), k, f, eyes(.098, .03, .24, shut, 1.12), both(q => at(sph(.05, '#F2A08E', 1, .6, .3), q * .172, -.055, .192)), at(turn(arc(.056, .013, '#2B4722', PI), 0, 0, PI), 0, -.05, .25), wrap && [lathe([[.2, -down - .17], [.262, -down - .06], [.285, -down + .1], [.28, -.4], [.266, -.36]], wrap), at(turn(ring(.276, .022, pale(wrap)), PI / 2), 0, -.38, 0)]);
  // lighter towards the tip, and never quite straight
  const P = m.geometry.attributes.position, C = m.geometry.attributes.color, base = new T.Color(c), tip = new T.Color('#9CC46F'), dark = new T.Color('#4A8039'), o = new T.Color();
  for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (Math.abs(C.getX(i) - base.r) + Math.abs(C.getY(i) - base.g) < .002) { o.copy(dark).lerp(tip, T.MathUtils.smoothstep(y, -.1, .66)); C.setXYZ(i, o.r, o.g, o.b); } if (y > 0) P.setX(i, P.getX(i) + y * y * .2); }
  return m; }
export const head = (v, o = {}) => v.kind === 'cat' ? cat(v, o.shut) : v.kind === 'cuke' ? cuke(v, o.shut, o.down, o.wrap) : human(v, o.shut);

// ---------- feet, hands, tail
export function shoe(v) { return v.kind === 'cat' ? bake(at(sph(.1, SKIN.cat, .9, .72, 1.45), 0, .07, 0), at(sph(.088, CREAM, 1, .68, .9), 0, .06, .085), [-.04, 0, .04].map(x => at(sph(.02, '#E9C9A6'), x, .075, .158)))
  : bake(box(.175, .05, .32, '#E9DDCB', .025), at(box(.16, .035, .3, WHITE, .015), 0, .04, 0), at(turn(sph(.088, WHITE, 1.02, .78, .95), .15), 0, .075, .055), at(sph(.022, '#E8B7A6'), 0, .142, .075)); }
const paw = (v, q) => v.kind === 'cat' ? bake(sph(.08, CREAM, 1, 1, 1.05), at(sph(.05, SKIN.cat, 1.2, .8, 1.2), 0, .05, 0)) : bake(sph(.068, skin(v), .9, 1.1, 1), at(turn(sph(.028, skin(v), .8, 1.5, .8), 0, 0, q * .4), -q * .045, .012, .045));
const tail = () => { const f = SKIN.cat, p = [[0, 0, 0], [0, -.04, -.22], [.03, .08, -.4], [.05, .34, -.46], [.02, .56, -.4], [-.03, .66, -.3]], c = new T.CatmullRomCurve3(p.map(q => V(...q)));
  return bake(rope(p, .05, f, 26), at(sph(.062, CREAM, 1, 1.25, 1), -.035, .67, -.29), [.34, .5, .66, .82].map(t => { const a = ring(.046, .014, '#BE7638'); a.quaternion.setFromUnitVectors(V(0, 0, 1), c.getTangent(t)); a.position.copy(c.getPoint(t)); return a; })); };

// ---------- standing and walking. The first ten parts keep the order of world.js person(): legs, shoes, robe, belt, arms, hands
export function folk(v) {
  const r = v.robe, l = pale(r), sk = skin(v), ck = v.kind === 'cuke', sh = ck ? .27 : .215;
  const robe = ck ? [lathe([[.2, .4], [.325, .34], [.35, .37], [.33, .55], [.29, .84], [.285, 1.06], [.27, 1.1]], r), at(turn(ring(.278, .03, l), PI / 2), 0, 1.09, 0)]
    : [lathe([[.2, .4], [.33, .34], [.357, .37], [.335, .55], [.272, .85], [.238, 1.02], [.2, 1.12], [.125, 1.2], [0, 1.23]], r), limb([0, 1.1, 0], [0, 1.28, 0], .085, sk), at(sph(.1, sk, 1.05, 1.25, .5), 0, 1.1, .155),
      both(q => rope([[q * .06, 1.235, -.11], [q * .135, 1.215, .01], [q * .125, 1.12, .175], [q * .055, .99, .25], [-q * .035, .875, .278]], .034, l, 16))];
  const body = bake(robe, rope([[.035, .84, .28], [.055, .6, .328], [.075, .37, .353]], .017, l), at(turn(ring(.343, .024, l), PI / 2), 0, .385, 0), at(turn(box(.12, .11, .025, deep(r, .93), .012), -.13, .55), .175, .56, .282), at(turn(box(.125, .025, .03, l, .01), -.13, .55), .171, .66, .273));
  const B = ck ? .292 : .275, belt = bake(at(turn(ring(B, .034, l), PI / 2), 0, .84, 0), at(sph(.05, l, 1.2, .9, .8), .03, .84, B + .022), rope([[.02, .83, B + .03], [-.03, .74, B + .055], [-.045, .62, B + .06]], .019, l, 8), rope([[.04, .83, B + .03], [.085, .75, B + .05], [.09, .65, B + .055]], .019, l, 8));
  const g = G(...[-1, 1].map(q => bake(limb([q * .12, .08, 0], [q * .12, .5, 0], ck ? .06 : .072, sk))), ...[-1, 1].map(q => at(shoe(v), q * .12, 0, .05)), body, belt,
    ...[-1, 1].map(q => bake(limb([q * sh, 1.04, 0], [q * .36, .76, 0], .078, r), limb([q * .352, .776, 0], [q * .366, .748, 0], .09, l))), ...[-1, 1].map(q => at(paw(v, q), q * .385, .645, 0)), at(head(v), 0, 1.46, 0));
  if (v.kind === 'cat') { const t = at(tail(), 0, .62, -.28); g.add(t); g.userData.tail = t; }
  if (isMan(v)) g.scale.set(1.08, 1.06, 1.05); return g; }
// ---------- sitting and yoga, the same poses as the class
const AT = {lotus: [.26, -.2], pan: [.26, -.2], tree: [.86, -.12], warrior: [.8, -.12]};
export function pose(kind, v) { const c = v.kind, f = W.figure(kind, v.robe, {skin: skin(v), pt: c === 'human' ? WHITE : skin(v), head: () => head(v, {shut: true, down: .84, wrap: v.robe})}); if (c === 'cat') f.add(at(tail(), 0, ...AT[kind])); return f; }
// knees and feet on a seat. k: thigh height, thigh front, foot height, foot front
export const lap = (v, thigh, [y1, z1, y2, z2]) => G(thigh, both(q => [limb([q * .13, y1, z1], [q * .13, y2 + .08, z2 - .07], .072, skin(v)), at(shoe(v), q * .13, y2 - .04, z2)]));
// where a hat and headphones go: [height, size]
export const HAT = {human: [1.62, 1], cat: [1.68, 1.04], cuke: [1.86, .84]}, PHONES = {human: 1.28, cat: 1.46, cuke: 1.24};
