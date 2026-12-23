// The town follows the visitor's own clock: morning, day, evening, night, and light snow in winter.
// For filming: add ?hour=21 or ?month=7 to the address.
import * as T from 'three';
const q = new URLSearchParams(location.search), num = k => q.has(k) && isFinite(+q.get(k)) ? +q.get(k) : null;
const zone = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } })();
const south = /^(Australia|Antarctica)\/|Auckland|Johannesburg|Sao_Paulo|Buenos_Aires|Santiago|Montevideo|Harare|Maputo/.test(zone);
const C = c => new T.Color(c), mix = (a, b, k) => a + (b - a) * k;
const L = {
  night: {bg: C('#4A5578'), sun: C('#AFC0F2'), si: .75, up: C('#8593CF'), low: C('#4C5270'), hi: 1.15, glow: 1, dir: [-.5, 1, .8]},
  dawn: {bg: C('#F0DCD2'), sun: C('#FFCFA6'), si: 2.0, up: C('#F1E2F0'), low: C('#CDB6A4'), hi: 1.45, glow: .35, dir: [.95, .62, .75]},
  day: {bg: C('#DDE6DF'), sun: C('#FFEBD2'), si: 2.35, up: C('#EEF1FB'), low: C('#CDBFA8'), hi: 1.75, glow: 0, dir: [-.5, 1, .8]},
  dusk: {bg: C('#EBC9B4'), sun: C('#FFBC90'), si: 2.0, up: C('#E3D3EA'), low: C('#B9A396'), hi: 1.5, glow: .8, dir: [-1, .6, .7]}};
export function makeSky({sc, sun, hemi, sunDir, mats, spots, calm}) {
  const now = () => { const d = new Date(); let h = num('hour'), m = num('month'); if (h == null) h = d.getHours() + d.getMinutes() / 60; if (m == null) m = d.getMonth() + 1; return [((h % 24) + 24) % 24, ((Math.round(m) - 1 + (south ? 6 : 0)) % 12 + 12) % 12]; };
  // lamps and windows
  const lights = Object.entries(mats).filter(([k]) => /^#FFE3A8|^#FFE6B8/.test(k)).map(([, m]) => [m, m.emissiveIntensity]);
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#888'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const pool = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({map: new T.CanvasTexture(c), color: '#FFB25E', transparent: true, blending: T.AdditiveBlending, depthWrite: false}), spots.length), o = new T.Object3D();
  spots.forEach(([a, b, r], i) => { o.position.set(a, .17, b); o.scale.set(r * 2, 1, r * 2); o.updateMatrix(); pool.setMatrixAt(i, o.matrix); }); pool.frustumCulled = false; sc.add(pool);
  const warm = new T.PointLight('#FFC98A', 0, 13, 1.4), mine = new T.PointLight('#FFD9AE', 0, 8, 1.6); warm.position.set(0, 3.0, 4.6); sc.add(warm, mine);
  // snow and fireflies
  const dots = (n, size, color, add) => { const p = new Float32Array(n * 3).map((_, i) => (Math.random() - .5) * (i % 3 === 1 ? 18 : 44)), G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.Points(G, new T.PointsMaterial({size, color, map: disc(), transparent: true, depthWrite: false, ...(add ? {blending: T.AdditiveBlending} : {})})); m.frustumCulled = false; m.visible = false; sc.add(m); return m; };
  const disc = () => { const d = document.createElement('canvas'); d.width = d.height = 32; const y = d.getContext('2d'), e = y.createRadialGradient(16, 16, 0, 16, 16, 16); e.addColorStop(0, '#fff'); e.addColorStop(.6, '#ffffffcc'); e.addColorStop(1, '#ffffff00'); y.fillStyle = e; y.fillRect(0, 0, 32, 32); return new T.CanvasTexture(d); };
  const snow = dots(calm ? 0 : 620, .2, '#FFFFFF'), fly = dots(calm ? 0 : 46, .24, '#FFE79A', 1), seed = [...Array(46)].map(() => [Math.random() * 6.3, 3 + Math.random() * 5.5, .6 + Math.random() * 3, .2 + Math.random() * .5]);
  const green = Object.entries(mats).filter(([k]) => /^#(BFC8A6|A8B48E|93A07F|74825F|9DAA88|A3AF8D|8A9A5B|EFE2CB)/.test(k)).map(([k, m]) => [m, m.color.clone(), /^#(BFC8A6|A8B48E|EFE2CB)/.test(k) ? .8 : .5]), white = C('#FAFCFF');
  let part = 'day', winter = false, glow = 0, key = '', T0 = 0; const d = new T.Vector3();
  function set() {
    const [h, m] = now(), k = h.toFixed(1) + m; if (k === key) return; key = k;
    const s = Math.cos((m - 5) / 6 * Math.PI), rise = 6.8 - s * 1.1, down = 18.6 + s * 2;      // longer days in summer
    const K = [[0, 'night'], [rise - .9, 'night'], [rise + .3, 'dawn'], [rise + 2, 'day'], [down - 1.6, 'day'], [down, 'dusk'], [down + 1.3, 'night'], [24, 'night']];
    let i = 0; while (i < K.length - 2 && h >= K[i + 1][0]) i++; const a = L[K[i][1]], b = L[K[i + 1][1]], t = Math.min(1, Math.max(0, (h - K[i][0]) / (K[i + 1][0] - K[i][0])));
    part = h < rise - .5 || h >= down + .8 ? 'night' : h < 12 ? 'morning' : h < down - 1 ? 'afternoon' : 'evening'; winter = m === 11 || m < 2;
    sc.background.lerpColors(a.bg, b.bg, t); sun.color.lerpColors(a.sun, b.sun, t); sun.intensity = mix(a.si, b.si, t); hemi.color.lerpColors(a.up, b.up, t); hemi.groundColor.lerpColors(a.low, b.low, t); hemi.intensity = mix(a.hi, b.hi, t);
    sunDir.set(...a.dir).lerp(d.set(...b.dir), t).normalize(); glow = mix(a.glow, b.glow, t);
    lights.forEach(([q, e]) => q.emissiveIntensity = e + glow * .75); pool.material.opacity = glow * .34; pool.visible = glow > .02; warm.intensity = glow * 9; mine.intensity = glow * 4;
    green.forEach(([q, was, w]) => q.color.copy(was).lerp(white, winter ? w : 0)); snow.visible = winter && !calm; fly.visible = !winter && glow > .5 && !calm; }
  set();
  return {set, get part() { return part; }, get glow() { return glow; }, get winter() { return winter; }, get hello() { return part === 'night' ? 'Good evening' : 'Good ' + part; },
    step(dt, at, look) { T0 += dt; mine.position.set(at.x, 3.2, at.z + 1.6); if (Math.floor(T0 / 20) !== Math.floor((T0 - dt) / 20)) set();
      if (snow.visible) { const p = snow.geometry.attributes.position, a = p.array; for (let i = 0; i < a.length; i += 3) { a[i] += Math.sin(T0 * .8 + i) * dt * .35 + dt * .3; a[i + 1] -= dt * (1.1 + (i % 7) * .13); if (a[i + 1] < -9) a[i + 1] += 18; if (a[i] > 22) a[i] -= 44; } p.needsUpdate = true; snow.position.set(look.x, 9, look.z + 4); }
      if (fly.visible) { const p = fly.geometry.attributes.position; seed.forEach(([a, r, y, v], i) => p.setXYZ(i, Math.cos(a + T0 * v * .3) * r + Math.sin(T0 * v + i) * .5, y + Math.sin(T0 * v * 2 + i) * .4, Math.sin(a + T0 * v * .3) * r)); p.needsUpdate = true; fly.position.set(0, 0, 0); fly.material.opacity = .55 + Math.sin(T0 * 2) * .25; } }};
}
