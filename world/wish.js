// The wish tree: colored papers in a big crown, and a paper you write on.
import * as T from 'three';
import * as W from './world.js';
import {$, store, hooks} from './shops.js';
const PAPER = ['#F6AFC6', '#FAD76B', '#9CCBEA', '#F69E78', '#BCA9E6', '#A9D68E'], PI = Math.PI, OFF = .42;
const LINES = ['Tonight I want to…', 'I wish for…', 'This year I want to…', 'For us, I wish…', 'I want more…'];
const clean = s => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, 90);
export function makeTree({sc, tree, calm, still, free, me, tone, visitor, partner, project}) {
  let wishes = store.get('wishes', []), theirs = [], hung = [], T0 = 0, col = 0, open = false, fresh = null;
  const {crown, two} = tree.userData;
  // blank papers all over the crown
  let q = 9; const R = () => (q = (q * 16807) % 2147483647) / 2147483647, spots = [];
  for (let n = 0; spots.length < 84 && n < 6000; n++) { const [x, y, z, r] = W.CROWN[R() * W.CROWN.length | 0], a = R() * 2 * PI, e = -.95 + R() * 1.35, p = [x + Math.cos(a) * Math.cos(e) * r * 1.02, y + Math.sin(e) * r * .88, z + Math.sin(a) * Math.cos(e) * r * 1.02];
    if (p[1] < 3.0 || R() > .45 + p[2] * .2 || W.CROWN.some(([X, Y, Z, k]) => ((p[0] - X) / k) ** 2 + ((p[1] - Y) / k / .86) ** 2 + ((p[2] - Z) / k) ** 2 < .96)) continue; if (spots.some(s => Math.hypot(s[0] - p[0], s[1] - p[1], s[2] - p[2]) < .52)) continue; spots.push([...p, R() * .34 + .1, R() * 6.3, R() * .5 - .25]); }
  const pm = new T.MeshLambertMaterial({side: T.DoubleSide, emissive: '#FFFFFF', emissiveIntensity: 0}), flat = new T.PlaneGeometry(.36, .52).translate(0, -.26, 0), papers = new T.InstancedMesh(flat, pm, spots.length), cord = new T.CylinderGeometry(.012, .012, 1, 4).translate(0, -.5, 0), cords = new T.InstancedMesh(cord, new T.MeshLambertMaterial({color: '#8C5C3C'}), spots.length), o = new T.Object3D();
  spots.forEach((s, i) => papers.setColorAt(i, new T.Color(PAPER[i % 6]))); papers.castShadow = true; for (const m of [papers, cords]) { m.frustumCulled = false; m.position.y = OFF; sc.add(m); }
  // small lights, on in the evening
  const bulbs = new T.InstancedMesh(new T.SphereGeometry(.055, 8, 6), new T.MeshBasicMaterial({color: '#FFE9A8'}), 60); { let n = 0; for (let i = 0; n < 60; i++) { const [x, y, z, r] = W.CROWN[i % W.CROWN.length], a = i * 2.4, e = Math.sin(i * 1.7) * .9; o.position.set(x + Math.cos(a) * Math.cos(e) * r * 1.03, y + Math.sin(e) * r * .89, z + Math.sin(a) * Math.cos(e) * r * 1.03); o.updateMatrix(); bulbs.setMatrixAt(n++, o.matrix); } bulbs.position.y = OFF; bulbs.frustumCulled = false; sc.add(bulbs); }
  const sway = t => { spots.forEach(([x, y, z, l, f, r], i) => { const w = calm ? 0 : Math.sin(t * 1.3 + f) * .16; o.position.set(x, y, z); o.rotation.set(w * .5, r + Math.atan2(x, z + 2) * .5, w); o.scale.set(1, l, 1); o.updateMatrix(); cords.setMatrixAt(i, o.matrix); o.scale.set(1, 1, 1); o.position.set(x + Math.sin(w) * l, y - Math.cos(w) * l, z); o.updateMatrix(); papers.setMatrixAt(i, o.matrix); }); papers.instanceMatrix.needsUpdate = cords.instanceMatrix.needsUpdate = true; }; sway(0);
  // written papers hang in front, big enough to read
  const wrap = (x, t, w) => { const L = ['']; for (let word of t.split(' ')) { while (x.measureText(word).width > w) { let n = word.length; while (x.measureText(word.slice(0, n)).width > w) n--; L.push(word.slice(0, n)); word = word.slice(n); } const l = (L.at(-1) + ' ' + word).trim(); if (x.measureText(l).width > w) L.push(word); else L[L.length - 1] = l; } return L.filter(Boolean); };
  const face = w => { const c = document.createElement('canvas'); c.width = 320; c.height = 420; const x = c.getContext('2d'); x.fillStyle = PAPER[w.c] || PAPER[0]; x.fillRect(0, 0, 320, 420); x.fillStyle = '#ffffff66'; x.fillRect(16, 16, 288, 388); x.fillStyle = '#3D4234'; x.beginPath(); x.arc(160, 34, 9, 0, 7); x.fill(); x.textAlign = 'center'; let s = 50, L; do { s -= 4; x.font = `600 ${s}px "Playfair Display",serif`; L = wrap(x, w.t, 262); } while (s > 20 && L.length * s * 1.18 > (w.n ? 290 : 330)); L.forEach((l, i) => x.fillText(l, 160, 214 + (i - (L.length - 1) / 2) * s * 1.18 + s * .3 - (w.n ? 12 : 0))); if (w.n) { x.font = '600 24px Montserrat,sans-serif'; x.fillText(w.n, 160, 386); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const slot = i => { const a = PI / 2 + [0, -.3, .3, -.6, .6, -.15, .15, -.45, .45, -.75, .75, 0][i % 12] * 1.05, low = i >= 5; return [Math.cos(a) * 3.45, low ? 4.75 : 3.55, Math.sin(a) * 3.35 + (low ? .1 : .15)]; };
  function hang() { hung.forEach(g => { sc.remove(g); g.children[0].material.map.dispose(); g.children[0].material.dispose(); }); const a = [...wishes.slice(-7).reverse().map(w => ({...w, n: visitor.name})), ...theirs.slice(-5).reverse().map(w => ({...w, n: partner() || w.n}))];
    hung = a.map((w, i) => { const [x, y, z] = slot(i), p = new T.Mesh(new T.PlaneGeometry(.86, 1.13).translate(0, -.56, 0), new T.MeshLambertMaterial({map: face(w), side: T.DoubleSide, emissive: '#fff', emissiveIntensity: 0})), s = new T.Mesh(cord, cords.material); s.scale.y = .9; s.position.y = .9; p.castShadow = true; const g = W.G(p, s); g.position.set(x, y + OFF, z); g.rotation.y = Math.atan2(x, z) * .6; g.userData.f = i * 1.3; p.material.emissiveMap = p.material.map; sc.add(g); return g; }); }
  hang();
  // ---------- the paper you write on
  const form = $('wish'), box = $('wt'), paint = () => { $('paper').style.setProperty('--p', PAPER[col]); [...$('wc').children].forEach((b, i) => b.setAttribute('aria-pressed', i === col)); };
  $('wc').replaceChildren(...PAPER.map((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-label', ['Pink', 'Yellow', 'Blue', 'Peach', 'Lilac', 'Green'][i] + ' paper'); b.onclick = () => { col = i; paint(); box.focus({preventScroll: true}); }; return b; }));
  const kb = () => { const v = window.visualViewport; form.style.setProperty('--kb', Math.max(0, v ? innerHeight - v.height - v.offsetTop : 0) + 'px'); };
  window.visualViewport?.addEventListener('resize', kb); window.visualViewport?.addEventListener('scroll', kb);
  const room = () => { $('wn').textContent = 90 - box.value.length; $('wh').disabled = !clean(box.value); box.style.height = 'auto'; box.style.height = Math.min(150, box.scrollHeight) + 'px'; };
  box.oninput = room; box.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!$('wh').disabled) form.requestSubmit(); } };
  function start() { still('wish'); open = true; const m = me(); m.position.set(-.2, .08, 4.3); m.rotation.y = PI; col = (wishes.length + new Date().getDate()) % 6; box.value = ''; box.placeholder = LINES[wishes.length % LINES.length]; $('wl').hidden = !wishes.length; form.className = ''; form.hidden = false; paint(); room(); kb(); box.focus({preventScroll: true}); tone(660, 0, .8, .08); tone(990, .1, .9, .06); }
  function stop() { if (!open) return; open = false; form.hidden = true; box.blur(); free(); }
  form.onsubmit = e => { e.preventDefault(); const t = clean(box.value); if (!t || form.className) return; const w = {t, c: col}; wishes = [...wishes, w].slice(-24); store.set('wishes', wishes); hooks.tell?.({t: 'wish', w}); hooks.count('Wish'); box.blur();
    const r = $('paper').getBoundingClientRect(), [X, Y] = project(new T.Vector3(...slot(0)).add(new T.Vector3(0, OFF - .5, 0))); form.style.setProperty('--fx', X - r.left - r.width / 2 + 'px'); form.style.setProperty('--fy', Y - r.top - r.height / 2 + 'px'); form.className = 'up';
    setTimeout(() => { hang(); fresh = hung[0]; fresh.userData.t = T0; [659, 784, 988, 1319].forEach((f, i) => tone(f, i * .1, 1.1, .1)); form.hidden = true; form.className = 'done'; setTimeout(() => { if (open) stop(); }, 2600); }, calm ? 60 : 720); };
  $('wx').onclick = stop; $('wl').onclick = () => { stop(); hooks.wishes(wishes, i => { wishes = wishes.filter((_, k) => k !== i); store.set('wishes', wishes); hang(); return wishes; }); };
  let see = 1; for (const m of two) m.transparent = false;
  return {start, stop, hang, get open() { return open; }, get mine() { return wishes; }, clean,
    theirs(l) { theirs = (Array.isArray(l) ? l : []).slice(-24).map(w => ({t: clean(w?.t), c: Math.min(5, Math.max(0, w?.c | 0))})).filter(w => w.t); hang(); }, add(w) { this.theirs([...theirs, w]); },
    step(dt, glow, hide) { T0 += dt; if (!calm) sway(T0); pm.emissiveIntensity = glow * .12; bulbs.visible = glow > .25 && crown.visible; hung.forEach(g => { g.rotation.z = calm ? 0 : Math.sin(T0 * 1.2 + g.userData.f) * .06 + (g === fresh ? Math.sin((T0 - g.userData.t) * 7) * .5 * Math.exp(-(T0 - g.userData.t) * 1.4) : 0); g.children[0].material.emissiveIntensity = glow * .22; });
      // see-through when you are behind it
      const want = hide ? .22 : 1; if (see !== want) { see = Math.abs(see - want) < .02 ? want : see + (want - see) * Math.min(1, dt * 7); two.forEach(m => { const tr = see < 1; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = see; m.depthWrite = !tr; }); papers.visible = cords.visible = see > .6; } }};
}
