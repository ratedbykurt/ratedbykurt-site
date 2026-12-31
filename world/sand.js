// The sand table: a real little landscape. Every grain height is kept in a grid, tools press it down, push it aside or pile it up.
import {T, W, PI, at, box, cyl, sph, tor, limb, G, canvas, basic, dyn, flat, ease, clamp, view, hit, note, tell, WOOD, DARK, BRASS} from './gparts.js';
import {hooks, store} from './shops.js';
import * as Master from './master.js';
export const TABLE = [-2.3, -1.55]; const SW = 1.96, SD = 1.3, TOP = .66, LOW = -.075, HIGH = .16;
const small = matchMedia('(pointer:coarse)').matches, NX = small ? 210 : 300, NZ = small ? 139 : 199, CX = SW / (NX - 1), CZ = SD / (NZ - 1);

// stamps and ideas are drawn once on a small canvas and read as heights or as a dotted line
const path = {
  Shell(x) { for (let i = -3; i <= 3; i++) { x.save(); x.rotate(i * .3); x.beginPath(); x.ellipse(0, -.2, .1, .62, 0, 0, 7); x.fill(); x.restore(); } x.beginPath(); x.arc(0, .5, .17, 0, 7); x.fill(); },
  Moon(x) { x.beginPath(); x.arc(0, 0, .8, .75, 5.53, false); x.quadraticCurveTo(-.42, 0, .585, .545); x.fill(); },
  Star(x) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, r = i % 2 ? .36 : .86; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); },
  Lotus(x) { for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * PI / 4); x.beginPath(); x.moveTo(0, -.14); x.quadraticCurveTo(.3, -.5, 0, -.88); x.quadraticCurveTo(-.3, -.5, 0, -.14); x.fill(); x.restore(); } x.beginPath(); x.arc(0, 0, .12, 0, 7); x.fill(); },
  Heart(x) { x.beginPath(); x.moveTo(0, .78); x.bezierCurveTo(-1.25, -.1, -.6, -1.05, 0, -.42); x.bezierCurveTo(.6, -1.05, 1.25, -.1, 0, .78); x.fill(); }};
const stamps = {}, SN = 72;
const stampOf = n => stamps[n] ??= (() => { const c = document.createElement('canvas'); c.width = c.height = SN; const x = c.getContext('2d', {willReadFrequently: true}); x.filter = 'blur(1.6px)'; x.translate(SN / 2, SN / 2); x.scale(SN * .46, SN * .46); x.fillStyle = '#000'; path[n](x); const d = x.getImageData(0, 0, SN, SN).data; return Float32Array.from({length: SN * SN}, (_, i) => d[i * 4 + 3] / 255); })();
const line = (n, f) => Array.from({length: n + 1}, (_, i) => f(i / n));
const IDEAS = [
  ['A calm wave', 'Three waves, from side to side.', [-.34, 0, .34].map(z => line(60, t => [-.8 + t * 1.6, z + Math.sin(t * PI * 4) * .1]))],
  ['A heart', 'One line. Start at the bottom.', [line(90, t => { const a = t * 2 * PI + PI; return [.033 * 16 * Math.sin(a) ** 3 * .92, -.033 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * .92 - .04]; })]],
  ['The moon', 'Two curves that meet at the tips.', [line(70, t => { const a = .75 + t * 4.78; return [Math.cos(a) * .48, Math.sin(a) * .48]; }), line(40, t => { const a = .75 + t * 4.78, k = 4 * t * (1 - t); return [.351 - k * .5, .327 * (1 - 2 * t)]; })]],
  ['A lotus', 'Six petals around the middle.', Array.from({length: 6}, (_, i) => line(34, t => { const a = i * PI / 3 + Math.sin(t * PI * 2) * .36, r = .12 + .4 * Math.sin(t * PI) ** .8; return [Math.cos(a) * r, Math.sin(a) * r]; }))]];

const TOOLS = {Draw: ['Stick', 'Fine rake', 'Wide rake', 'Board', 'Pour'], Stamp: ['Shell', 'Moon', 'Star', 'Lotus', 'Heart'], Place: ['Stone', 'Seashell', 'Lantern', 'Bonsai', 'Water lily']};
const things = {
  Stone: () => { const m = sph(.1, '#8B857E', 1.25, .7, 1); m.position.y = .04; return G(m); },
  Seashell: () => G(Array.from({length: 7}, (_, i) => { const m = sph(.05, i % 2 ? '#F6D9CF' : '#FFF4EC', .42, .34, 1.5); m.rotation.y = (i - 3) * .3; m.position.set((i - 3) * .017, .025, -.035 + Math.abs(i - 3) * .008); return m; }), at(sph(.026, '#EDBFAF'), 0, .02, .05)),
  Lantern: () => G(cyl(.06, .07, .03, '#B9B0A6'), cyl(.022, .028, .12, '#C9C0B5'), at(box(.12, .02, .12, '#B9B0A6', .008), 0, .11, 0), at(box(.075, .07, .075, '#FFE3A8', .01, {e: .7}), 0, .13, 0), at((() => { const m = cyl(.012, .11, .06, '#A79D92', {}, 4); m.rotation.y = PI / 4; return m; })(), 0, .195, 0), at(sph(.016, '#A79D92'), 0, .262, 0)),
  Bonsai: () => G(at(box(.2, .045, .13, '#5E6E8E', .015), 0, 0, 0), limb([0, .04, 0], [.035, .12, 0], .014, '#7A5A44'), limb([.035, .12, 0], [-.03, .2, .01], .011, '#7A5A44'), limb([.03, .11, 0], [.09, .15, 0], .008, '#7A5A44'), at(sph(.07, '#8AA06C', 1.25, .5, 1), -.03, .225, .01), at(sph(.045, '#9DB37D', 1.25, .5, 1), .1, .165, 0), at(sph(.04, '#7F9662', 1.2, .5, 1), -.085, .165, .02)),
  'Water lily': () => at(W.lotus(.15), 0, .01, 0)};

export function build(g) {
  const [X0, Z0] = TABLE, leg = (x, z) => at(box(.13, .5, .13, DARK, .02), x, 0, z);
  g.add(at(G([-1, 1].map(a => [-1, 1].map(b => leg(a * (SW / 2 - .02), b * (SD / 2 - .02)))), at(box(SW + .1, .1, SD + .1, WOOD, .02), 0, .42, 0),
    [-1, 1].map(s => [at(box(SW + .26, .2, .1, WOOD, .03), 0, .5, s * (SD / 2 + .07)), at(box(.1, .2, SD + .24, WOOD, .03), s * (SW / 2 + .07), .5, 0)]), [-1, 1].map(s => at(box(SW + .1, .012, .014, BRASS, .004), 0, .6, s * (SD / 2 + .122)))), X0, .05, Z0));
  // the sand itself
  const N = NX * NZ, H = new Float32Array(N), pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), uv = new Float32Array(N * 2), col = new Float32Array(N * 3), idx = new Uint32Array((NX - 1) * (NZ - 1) * 6), grain = Float32Array.from({length: N}, (_, i) => (Math.sin(i * 12.9898) * 43758.5453 % 1));
  for (let j = 0, k = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const q = j * NX + i; pos[q * 3] = i * CX - SW / 2; pos[q * 3 + 2] = j * CZ - SD / 2; nor[q * 3 + 1] = 1; uv[q * 2] = i * CX * 1.3; uv[q * 2 + 1] = j * CZ * 1.3; if (i < NX - 1 && j < NZ - 1) { idx.set([q, q + NX, q + 1, q + 1, q + NX, q + NX + 1], k); k += 6; } }
  const geo = new T.BufferGeometry(); for (const [n, a] of [['position', pos], ['normal', nor], ['color', col]]) geo.setAttribute(n, new T.BufferAttribute(a, 3).setUsage(T.DynamicDrawUsage)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(new T.BufferAttribute(idx, 1)); geo.boundingSphere = new T.Sphere(new T.Vector3(), 2);
  // single grains: pale, dark and a few that shine
  const grains = canvas(512, 512, x => { const d = x.createImageData(512, 512); for (let i = 0; i < 512 * 512; i++) { const r = Math.random(), v = r < .05 ? 178 : r > .985 ? 255 : 222 + Math.random() * 26; d.data.set([v, v - 2, v - 7, 255], i * 4); } x.putImageData(d, 0, 0); }); grains.wrapS = grains.wrapT = T.RepeatWrapping;
  const bed = dyn(new T.Mesh(geo, small ? new T.MeshLambertMaterial({vertexColors: true, map: grains}) : new T.MeshPhongMaterial({vertexColors: true, map: grains, bumpMap: grains, bumpScale: .6, specular: '#4A3C26', shininess: 14})));
  // what the stick throws up
  const FN = 70, spray = dyn(new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(FN * 3).fill(-9), 3)), new T.PointsMaterial({color: '#E9CF9E', size: .012}))), bits = Array.from({length: FN}, () => ({x: 0, y: -9, z: 0, a: 0, b: 0, c: 0})); let bit = 0; spray.frustumCulled = false; g.add(at(spray, X0, TOP, Z0));
  const throwUp = (x, z) => { for (let i = 0; i < 3; i++) { const b = bits[bit = (bit + 1) % FN], a = Math.random() * 7, v = .1 + Math.random() * .22; Object.assign(b, {x, y: .01, z, a: Math.cos(a) * v, b: .25 + Math.random() * .4, c: Math.sin(a) * v}); } };
  const fall = dt => { const p = spray.geometry.attributes.position; bits.forEach((b, i) => { if (b.y > -1) { b.b -= 3 * dt; b.x += b.a * dt; b.y += b.b * dt; b.z += b.c * dt; if (b.y < 0) b.y = -9; } p.setXYZ(i, b.x, b.y, b.z); }); p.needsUpdate = true; }; bed.receiveShadow = true; g.add(at(bed, X0, TOP, Z0));
  function redo(a = 0, b = 0, c = NX - 1, d = NZ - 1) {
    a = Math.max(0, a - 1); b = Math.max(0, b - 1); c = Math.min(NX - 1, c + 1); d = Math.min(NZ - 1, d + 1);
    for (let j = b; j <= d; j++) for (let i = a; i <= c; i++) { const q = j * NX + i, l = H[i ? q - 1 : q], r = H[i < NX - 1 ? q + 1 : q], u = H[j ? q - NX : q], w = H[j < NZ - 1 ? q + NX : q]; let x = (l - r) / (2 * CX), z = (u - w) / (2 * CZ); const n = 1 / Math.hypot(x, 1, z); pos[q * 3 + 1] = H[q]; nor[q * 3] = x * n; nor[q * 3 + 1] = n; nor[q * 3 + 2] = z * n;
      // light from the left, shade in the grooves: this makes the lines readable from above
      const s = clamp(1 + (x * -.32 + z * .2) + H[q] * 5.5 + grain[q] * .035, .45, 1.22); col[q * 3] = .9 * s; col[q * 3 + 1] = .775 * s; col[q * 3 + 2] = .575 * s; }
    for (const n of ['position', 'normal', 'color']) geo.attributes[n].needsUpdate = true; }
  const old = [], keep = () => { old.push({h: H.slice(), t: put.children.map(o => [o, o.position.clone()])}); if (old.length > 14) old.shift(); };
  const put = dyn(G()); g.add(at(put, X0, TOP, Z0));
  const box4 = (x, z, r) => [Math.floor((x - r + SW / 2) / CX), Math.floor((z - r + SD / 2) / CZ), Math.ceil((x + r + SW / 2) / CX), Math.ceil((z + r + SD / 2) / CZ)];
  const each = (x, z, r, f) => { let [a, b, c, d] = box4(x, z, r); a = Math.max(0, a); b = Math.max(0, b); c = Math.min(NX - 1, c); d = Math.min(NZ - 1, d); if (a > c || b > d) return; for (let j = b; j <= d; j++) for (let i = a; i <= c; i++) { const q = j * NX + i, dx = pos[q * 3] - x, dz = pos[q * 3 + 2] - z; f(q, dx, dz, Math.hypot(dx, dz)); } dirty = dirty ? [Math.min(dirty[0], a), Math.min(dirty[1], b), Math.max(dirty[2], c), Math.max(dirty[3], d)] : [a, b, c, d]; };
  let dirty = null;
  // one touch of a tool. A groove pushes its sand up to both sides
  const groove = (x, z, r, deep) => each(x, z, r * 2.1, (q, dx, dz, d) => { const k = d / r; if (k < 1) H[q] = Math.min(H[q], Math.max(LOW, -deep * (1 - k * k))); else if (k < 2.1) { const rim = deep * .42 * Math.sin((k - 1) / 1.1 * PI); if (H[q] > -.004) H[q] = Math.min(HIGH, Math.max(H[q], rim)); } });
  const comb = (x, z, n, gap, r, deep, a) => { const px = -Math.sin(a), pz = Math.cos(a); for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * gap; groove(x + px * o, z + pz * o, r, deep); } };
  const flatten = (x, z, a) => { const c = Math.cos(a), s = Math.sin(a); each(x, z, .2, (q, dx, dz) => { const u = dx * c + dz * s, v = -dx * s + dz * c; if (Math.abs(u) < .055 && Math.abs(v) < .19) H[q] *= .35; }); };
  const pour = (x, z) => each(x, z, .13, (q, dx, dz, d) => { H[q] = Math.min(HIGH, H[q] + .011 * Math.exp(-((d / .055) ** 2))); });
  const press = (n, x, z, a, r = .17) => { const S = stampOf(n), c = Math.cos(a), s = Math.sin(a); each(x, z, r * 1.25, (q, dx, dz, d) => { const u = (dx * c + dz * s) / r * .92, v = (-dx * s + dz * c) / r * .92, i = Math.round((u * .5 + .5) * (SN - 1)), j = Math.round((v * .5 + .5) * (SN - 1)), k = i >= 0 && j >= 0 && i < SN && j < SN ? S[j * SN + i] : 0; const plate = d < r ? -.014 : d < r * 1.18 ? .012 * Math.sin((d / r - 1) / .18 * PI) : null; if (plate === null) return; H[q] = clamp((d < r ? plate : Math.max(H[q], plate)) - (d < r ? k * .036 : 0), LOW, HIGH); }); };
  const rings = (x, z, r) => { for (let i = 1; i < 4; i++) { const R = r + i * .045; each(x, z, R + .03, (q, dx, dz, d) => { const k = (d - R) / .017; if (Math.abs(k) < 1) H[q] = Math.min(H[q], -.018 * (1 - k * k)); }); } };
  // the tool in the air, and the dotted line of an idea
  const hand = dyn(G()), looks = {}; hand.visible = false; g.add(hand);
  const look = n => looks[n] ??= dyn(n === 'Stick' ? G(limb([0, .02, 0], [.2, .52, .16], .016, '#8A5F45')) : n === 'Fine rake' || n === 'Wide rake' ? (() => { const w = n === 'Fine rake' ? .2 : .36, k = n === 'Fine rake' ? 5 : 5; return G(box(.035, .035, w + .05, WOOD, .01), limb([0, .03, 0], [.38, .42, 0], .014, '#A97B57'), Array.from({length: k}, (_, i) => at(cyl(.009, .006, .05, DARK, {}, 8), 0, -.035, (i / (k - 1) - .5) * w))); })() : n === 'Board' ? G(box(.03, .13, .38, '#A97B57', .01), at(box(.05, .03, .2, DARK, .01), 0, .13, 0)) : n === 'Pour' ? G(at(cyl(.012, .07, .13, '#D9C3A0', {a: .85}, 24), 0, .1, 0), at(cyl(.07, .075, .06, BRASS, {}, 24), 0, .23, 0)) : TOOLS.Stamp.includes(n) ? G(cyl(.17, .17, .05, WOOD), at(cyl(.035, .05, .16, DARK), 0, .05, 0), at(sph(.055, BRASS), 0, .24, 0)) : G(things[n]()));
  const dots = dyn(new T.Mesh(new T.PlaneGeometry(SW, SD), basic(null, {transparent: true, depthWrite: false, opacity: .8}))); dots.visible = false; g.add(at(flat(dots, -PI / 2), X0, TOP + .02, Z0));
  let kit, s, grit;
  const fresh = () => ({tab: 'Draw', tool: 'Stick', man: false, idea: -1, len: 0, used: new Set(), put: 0, down: null, dir: 0, drag: null, flat: 0});
  const showIdea = () => { dots.visible = s.idea >= 0; if (s.idea < 0) return; const L = IDEAS[s.idea][2]; s.todo = L.flat().map(p => [...p, 0]); dots.material.map?.dispose(); dots.material.map = canvas(980, 650, (x, w, h) => { x.fillStyle = '#6B4A63'; for (const l of L) l.forEach(([a, b], i) => { if (i % 2) return; x.beginPath(); x.arc((a / SW + .5) * w, (b / SD + .5) * h, 5, 0, 7); x.fill(); }); }); dots.material.needsUpdate = true; };
  const bar = say => {
    const tabs = ['Draw', 'Stamp', 'Place', 'More'], list = s.tab === 'More' ? ['Mandala', 'Give me an idea', 'Undo', 'Shake it flat', 'Save a picture', 'Sand master'] : TOOLS[s.tab], on = n => s.tab === 'More' ? n === 'Mandala' && s.man || n === 'Give me an idea' && s.idea >= 0 : n === s.tool;
    kit.talk(`${note('', '')}<div class="chips tabs2">${tabs.map(t => `<button aria-pressed="${t === s.tab}">${t}</button>`).join('')}<button class="out">Step away</button></div><div class="chips">${list.map(n => `<button aria-pressed="${on(n)}">${n}</button>`).join('')}</div>`, (b, i) => {
      if (i < 4) { s.tab = tabs[i]; if (TOOLS[s.tab]) s.tool = TOOLS[s.tab][0]; return bar(); } if (i === 4) return kit.stop();
      const n = list[i - 5]; if (s.tab !== 'More') { s.tool = n; return bar(); }
      if (i === 5) { s.man = !s.man; return bar(s.man ? 'Every line now turns into six.' : 'One line at a time again.'); }
      if (i === 6) { s.idea = s.idea + 1 >= IDEAS.length ? -1 : s.idea + 1; showIdea(); return bar(s.idea < 0 ? 'No dots. Just you and the sand.' : `${KL(IDEAS[s.idea][0])}. ${KL(IDEAS[s.idea][1])}`); }
      if (i === 7) return back();
      if (i === 8) { keep(); s.flat = 1; put.clear(); const r = kit.rub(700); r.set(.2); setTimeout(() => r.stop(), 900); return tell('Smooth again. Like the beach at six in the morning.'); }
      if (i === 9) photo(); if (i === 10) test.begin(kit); });
    tell(say || {Draw: {Stick: 'Draw with one finger or the mouse. Slowly is nicer.', 'Fine rake': 'Five thin lines at once.', 'Wide rake': 'The big one. Good for waves.', Board: 'Pull it over a mistake.', Pour: 'Hold still and a dune grows.'}[s.tool], Stamp: 'Press it into the sand. It turns a little each time.', Place: 'Tap to put it down, drag to move it, pull it off the table to take it back.', More: 'Pick one.'}[s.tab]); };
  const back = () => { const o = old.pop(); if (!o) return tell('Nothing to undo.'); H.set(o.h); put.clear(); for (const [m, p] of o.t) { m.position.copy(p); put.add(m); } s.flat = 0; redo(); };
  const photo = () => { const h = hand.visible, d = dots.visible; hand.visible = dots.visible = false; const c = kit.photo(X0, TOP, Z0, SW + .34, SD + .3); hand.visible = h; dots.visible = d; const a = document.createElement('a'); a.download = 'sand.png'; a.href = c.toDataURL('image/png'); a.click(); tell('Saved. It looks even better framed.'); };
  // six turned copies of a point, and their mirror images
  const copies = (x, z, a) => { if (!s.man) return [[x, z, a]]; const r = Math.hypot(x, z), t = Math.atan2(z, x), o = []; for (let i = 0; i < 6; i++) { const q = i * PI / 3; o.push([Math.cos(t + q) * r, Math.sin(t + q) * r, a + q], [Math.cos(q - t) * r, Math.sin(q - t) * r, q - a]); } return o; };
  const touch = (x, z, a) => { for (const [u, v, q] of copies(x, z, a)) { if (Math.abs(u) > SW / 2 + .05 || Math.abs(v) > SD / 2 + .05) continue; if (s.tool === 'Stick') groove(u, v, .024, .042); else if (s.tool === 'Fine rake') comb(u, v, 5, .05, .015, .028, q); else if (s.tool === 'Wide rake') comb(u, v, 5, .09, .024, .036, q); else if (s.tool === 'Board') flatten(u, v, q); else if (s.tool === 'Pour') pour(u, v); } };
  const local = ray => { const p = hit(ray, TOP); return p && [p.x - X0, p.z - Z0]; }, inside = ([x, z]) => Math.abs(x) < SW / 2 && Math.abs(z) < SD / 2;
  const float = (p, press) => { hand.visible = !!p && !s.drag; if (!p) return; const m = look(s.tool); if (hand.children[0] !== m) { hand.clear(); hand.add(m); } const place = TOOLS.Place.includes(s.tool); at(hand, X0 + p[0], TOP + (press ? .01 : s.tool === 'Pour' ? .12 : place ? .1 : .06), Z0 + p[1]); hand.rotation.y = place || TOOLS.Stamp.includes(s.tool) ? 0 : -s.dir; };
  const ok = () => {};
  function traced(x, z) { if (s.idea < 0 || !s.todo) return; let n = 0; for (const p of s.todo) { if (!p[2] && Math.hypot(p[0] - x, p[1] - z) < .05) p[2] = 1; n += p[2]; } if (n > s.todo.length * .88) { const w = IDEAS[s.idea][0]; s.todo = null; dots.visible = false; s.idea = -1; [523, 659, 784, 1047].forEach((f, i) => kit.tone(f, i * .12, 1.1, .12)); if (s.tab === 'More') bar(); tell(`${KL(w)}. ${KL('Beautiful. Leave it or rake around it.')}`); } }
  const stage = dyn(G()); g.add(at(stage, X0, TOP, Z0));
  const test = Master.build({SW, SD, H, root: stage, groove, each, loud: v => { s.loud = v; }, grains: throwUp, smooth: () => { s.flat = .9; put.clear(); }, save: () => ({h: H.slice(), t: [...put.children]}), restore: o => { H.set(o.h); put.clear(); if (o.t.length) put.add(...o.t); s.flat = 0; dirty = null; redo(); }, free: () => bar()});
  redo(); // first look: a rake pattern with one stone, so the table never looks empty
  const rest = () => { H.fill(0); put.clear(); for (let k = 0; k < 5; k++) for (let i = 0; i <= 150; i++) { const t = i / 150; groove(-SW / 2 + t * SW, -.46 + k * .1 + Math.sin(t * PI * 3) * .06, .02, .032); } rings(.5, .3, .1); put.add(dyn(at(things.Stone(), .5, 0, .3)), dyn(at(things.Bonsai(), -.62, 0, .34))); rings(-.62, .34, .1); dirty = null; redo(); }; rest();
  return {
    H, test, get s() { return s; },
    begin(k) { kit = k; s = s || fresh(); s.down = s.drag = null; k.me.visible = false; k.me.position.set(X0 + .3, .05, Z0 + 1.25); k.me.rotation.y = PI; showIdea(); grit = k.rub(1500, .5); test.begin(k); },
    down(ray, e) { const p = local(ray); if (!p) return; if (test.on) return test.down(p); if (s.tab === 'More') { s.tab = 'Draw'; if (!TOOLS.Draw.includes(s.tool)) s.tool = 'Stick'; bar(); }
      if (TOOLS.Place.includes(s.tool)) { const near = [...put.children].sort((a, b) => Math.hypot(a.position.x - p[0], a.position.z - p[1]) - Math.hypot(b.position.x - p[0], b.position.z - p[1]))[0]; if (near && Math.hypot(near.position.x - p[0], near.position.z - p[1]) < .12) { keep(); s.drag = near; float(p); kit.clack(420); return; } if (!inside(p)) return; if (put.children.length > 23) return tell('The table is full. Take something back first.'); keep(); for (const [u, v] of s.man ? copies(p[0], p[1], 0).filter((_, i) => !(i % 2)) : [p]) if (inside([u, v])) { const m = dyn(at(things[s.tool](), u, 0, v)); m.rotation.y = s.put * 1.3; put.add(m); rings(u, v, .1); } s.put++; s.used.add(s.tool); kit.clack(360 + Math.random() * 90); ok(); return; }
      if (!inside(p)) return; keep(); s.used.add(TOOLS.Stamp.includes(s.tool) ? 'Stamp' : s.tool);
      if (TOOLS.Stamp.includes(s.tool)) { s.turn = (s.turn || 0) + .35; for (const [u, v, q] of copies(p[0], p[1], s.man ? Math.atan2(p[1], p[0]) + PI / 2 : s.turn)) press(s.tool, u, v, q, s.man ? .13 : .17); kit.clack(180); grit.set(.12); setTimeout(() => grit?.set(0), 120); s.len += .3; ok(); return; }
      s.down = p; if (s.tool === 'Stick' || s.tool === 'Pour') touch(...p, s.dir); traced(...p); },
    move(ray) { const p = local(ray); if (!p) return; if (test.on) { test.move(p); const q = test.tip(); s.tool = 'Stick'; float(q || null, 1); return; } if (s.drag) { s.drag.position.set(p[0], .05, p[1]); return; } if (!s.down) return; const [x, z] = s.down, dx = p[0] - x, dz = p[1] - z, L = Math.hypot(dx, dz); if (L < .006) return; const a = Math.atan2(dz, dx); if (L > .012 || !s.len) s.dir = a; const n = Math.max(1, Math.ceil(L / .012)); for (let i = 1; i <= n; i++) { const u = x + dx * i / n, v = z + dz * i / n; touch(u, v, s.dir); traced(u, v); if (!s.down) break; } s.len += L; s.down = p; s.loud = Math.min(.22, L * 4); throwUp(...p); float(p, 1); ok(); },
    hover(ray) { const p = local(ray); if (test.on) s.tool = 'Stick'; float(p && inside(p) ? p : null); },
    up() { if (test.on) { test.up(); hand.visible = false; return; } if (s.drag) { const p = [s.drag.position.x, s.drag.position.z]; if (inside(p)) { s.drag.position.y = 0; rings(...p, .1); kit.clack(340); } else { put.remove(s.drag); kit.tone(300, 0, .2, .08); } s.drag = null; } s.down = null; hand.visible = false; },
    step(dt) { fall(dt); if (test.on) test.step(dt); if (s.down && s.tool === 'Pour') { touch(...s.down, 0); s.loud = .1; float(s.down); } if (s.flat > 0) { s.flat -= dt * 1.3; const k = Math.exp(-6 * dt); for (let i = 0; i < N; i++) H[i] *= k; if (s.flat <= 0) H.fill(0); dirty = [0, 0, NX - 1, NZ - 1]; } if (dirty) { redo(...dirty); dirty = null; } s.loud = (s.loud || 0) * Math.exp(-9 * dt); grit.set(s.loud); },
    key(e) { if (test.on) return false; if (e.code === 'KeyZ' || e.code === 'Backspace') { back(); return true; } return false; },
    end() { test.end(); grit?.stop(); grit = null; hand.visible = dots.visible = false; kit.me.position.set(X0 + .55, .05, Z0 + 1.25); kit.me.rotation.y = PI; if (s) s.down = s.drag = null; },
    view(tl, tp, a) { const p = a < 1, d = Math.max(p ? 6.4 : 5.2, 2.5 / (.536 * a)); view(tl, tp, X0, TOP - (p ? .75 : .32), Z0 + (p ? .55 : .2), d, 1.02, 0); }
  };
}
export const about = () => ['The sand table', Master.level() >= Master.TESTS.length ? 'You are the sand master. The cat knows.' : Master.level() ? `Drawing ${Master.level() + 1} of 10. The cat is waiting.` : 'Ten drawings, one line each. And there is a cat.', 'Draw in the sand', () => hooks.play('sand')];
