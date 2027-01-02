// Christmas and New Year in the town. Nothing else depends on this file.
// It switches itself off after the date in data.js (CONFIG.season.until). To take it down earlier, set season to null there.
// To look at the town with or without it, on any date: add ?season=1 or ?season=0 to the address.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as W from './world.js';
import {tex} from './fx.js';
const {G, at, box, cyl, sph, tor, limb} = W, PI = Math.PI, RED = '#B5383A', PINE = '#4F7350', GOLD = '#E3B95F', CREAM = '#FFFDF9', K = 1.15;

// everything still becomes one mesh with painted corners, so the whole theme is only a few things to draw
const paint = tex(new T.MeshLambertMaterial({vertexColors: true}), '');
function fuse(root) { root.updateMatrixWorld(true); const all = []; root.traverse(o => { if (!o.isMesh) return; const g = new T.BufferGeometry(), n = o.geometry.attributes.position.count, c = o.material.color, k = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.set([c.r, c.g, c.b], i * 3); for (const a of ['position', 'normal']) g.setAttribute(a, o.geometry.attributes[a].clone()); g.setAttribute('color', new T.BufferAttribute(k, 3)); g.setIndex(o.geometry.index ? o.geometry.index.clone() : [...Array(n).keys()]); g.applyMatrix4(o.matrixWorld); all.push(g); }); const m = new T.Mesh(mergeGeometries(all), paint); m.castShadow = m.receiveShadow = true; return m; }

const bow = (s = 1) => { const g = G(at(sph(.09, RED, .8, .9, .7), 0, 0, .03)); for (const q of [-1, 1]) { const l = sph(.16, RED, 1.15, .72, .4), t = box(.09, .34, .03, RED, .01); l.position.set(q * .18, .04, 0); l.rotation.z = q * .35; t.position.set(q * .1, -.36, 0); t.rotation.z = q * .3; g.add(l, t); } g.scale.setScalar(s); return g; };
const wreath = (R = .3) => { const g = G(); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; g.add(at(sph(R * .34, i % 2 ? PINE : '#5F8560', 1, 1, .7), Math.cos(a) * R, Math.sin(a) * R, 0)); if (i % 3 === 0) g.add(at(sph(R * .13, i % 2 ? GOLD : RED), Math.cos(a) * R * 1.02, Math.sin(a) * R * 1.02, R * .27)); } g.add(at(bow(R * 1.5), 0, -R * .95, R * .3)); return g; };
const gift = (w, h, c, r) => G(box(w, h, w, c, .04), at(box(w + .02, h + .02, w * .18, r, .01), 0, 0, 0), at(box(w * .18, h + .02, w + .02, r, .01), 0, 0, 0), at(sph(w * .13, r, 1.5, .8, .8), -w * .14, h + .05, 0), at(sph(w * .13, r, 1.5, .8, .8), w * .14, h + .05, 0));
const cane = () => { const g = G(); for (let i = 0; i < 6; i++) g.add(at(cyl(.065, .065, .17, i % 2 ? CREAM : RED, {}, 14), 0, i * .165, 0)); for (let i = 0; i < 5; i++) { const a = PI - i * PI / 5, b = PI - (i + 1) * PI / 5, p = q => [.19 + Math.cos(q) * .19, .99 + Math.sin(q) * .19, 0]; g.add(limb(p(a), p(b), .062, i % 2 ? RED : CREAM)); } g.add(at(bow(.5), 0, .62, .08)); return g; };
const hat = () => { const g = G(at(cyl(.02, .27, .42, RED, {}, 20), 0, .02, 0), at(sph(.085, CREAM), 0, .45, -.03)), b = tor(.27, .065, CREAM); b.rotation.x = PI / 2; g.add(b); return g; };

export function deck({sc, solid, leaves, couple, calm}) {
  const still = G(), bulbs = [], line = (pts, step, c0 = 0) => { let left = 0, n = c0; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = a.distanceTo(b); while (left <= L) { bulbs.push([a.clone().lerp(b, left / L), n++]); left += step; } left -= L; } };
  const cord = (pts, r = .02) => { for (let i = 0; i < pts.length - 1; i++) still.add(limb(pts[i].toArray(), pts[i + 1].toArray(), r, '#4B5D45')); };

  // ---------- the big tree by the main path, with presents
  const X = 4, Z = 12, tree = G(at(cyl(.24, .3, .8, '#8C5C3C'), X, 0, Z)); still.add(at(cyl(.62, .5, .5, RED), X, .02, Z), at((() => { const t = tor(.6, .05, GOLD); t.rotation.x = PI / 2; return t; })(), X, .5, Z));
  const green = [], tiers = [[1.75, 1.75, .7], [1.45, 1.55, 1.65], [1.14, 1.4, 2.5], [.82, 1.25, 3.3], [.5, 1.05, 4.05]]; tiers.forEach(([r, h, y], i) => { const c = at(cyl(.06, r, h, i % 2 ? '#587D55' : PINE, {k: 'leaf'}, 40), X, y, Z); green.push(c); sc.add(c); });
  tiers.forEach(([r, h, y], i) => { const n = 9 - i, R = r * .93; for (let j = 0; j < n; j++) { const a = j / n * 2 * PI + i * .5; still.add(at(sph(.12, [RED, GOLD, CREAM, '#D98CA3'][(j + i) % 4]), X + Math.cos(a) * R, y + .07, Z + Math.sin(a) * R)); } });
  const spiral = []; for (let i = 0; i <= 150; i++) { const k = i / 150, y = .95 + k * 3.95, t = tiers.findLast(q => y >= q[2]) || tiers[0], R = Math.max(.12, t[0] * (1 - (y - t[2]) / t[1]) * .98 + .05), a = k * 7 * 2 * PI; spiral.push(new T.Vector3(X + Math.cos(a) * R, y, Z + Math.sin(a) * R)); } line(spiral, .36);
  const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? .17 : .4; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const star = at(W.ext(s, .09, '#FFD877', {b: .03, e: .55}), X, 5.35, Z - .04); star.castShadow = false; sc.add(star);
  [[-1.35, 1.15, .62, .5, RED, GOLD], [-.55, 1.6, .5, .38, CREAM, RED], [.35, 1.55, .7, .42, '#5D6790', CREAM], [1.2, 1.2, .5, .62, GOLD, RED], [1.75, .4, .44, .34, '#D98CA3', CREAM], [-1.85, .35, .46, .36, PINE, GOLD]].forEach(([x, z, w, h, c, r], i) => still.add(at(gift(w, h, c, r), X + x, .02, Z + z, i * .7)));
  solid.push([X, Z, 2.1]);

  // ---------- the gate
  const GY = 1.87, GZ = 20.4, ring = [...Array(41)].map((_, i) => { const a = -.55 + i / 40 * (PI + 1.1); return new T.Vector3(Math.cos(a) * 2.0, GY + Math.sin(a) * 2.0, GZ + .1); }); line(ring, .3);
  for (let i = 0; i < 30; i++) { const a = -.5 + i / 29 * (PI + 1); still.add(at(sph(.15, i % 2 ? PINE : '#5F8560', 1, 1, .8), Math.cos(a) * 1.93, GY + Math.sin(a) * 1.93, GZ)); if (i % 5 === 2) still.add(at(sph(.075, i % 2 ? GOLD : RED), Math.cos(a) * 1.96, GY + Math.sin(a) * 1.96, GZ + .16)); }
  still.add(at(box(3.3, .66, .12, RED, .1), 0, 3.82, GZ), at(box(3.16, .52, .13, '#A33134', .08), 0, 3.89, GZ), limb([-1.1, 3.6, GZ], [-1.1, 4.1, GZ], .04, GOLD), limb([1.1, 3.6, GZ], [1.1, 4.1, GZ], .04, GOLD));
  const sign = W.text('Happy New Year', 3.0, .5, '#FFF3D6', null, 56); sign.material = new T.MeshBasicMaterial({map: sign.material.map, transparent: true}); sign.position.set(0, 4.15, GZ + .075); sc.add(sign);

  // ---------- lights along the roofs, in each building's own front
  const arc = (R, y, z, a, b, n = 28) => [...Array(n + 1)].map((_, i) => { const q = a + (b - a) * i / n; return [Math.cos(q) * R, y + Math.sin(q) * R, z]; }), swag = (w, y, z, n = 5, d = .13) => [...Array(n * 6 + 1)].map((_, i) => [-w / 2 + w * i / n / 6, y - Math.sin(i % 6 / 6 * PI) * d, z]);
  const curve = q => { const u = Math.abs(q), k = 1 - u; return [Math.sign(q) * (2 * u * (1 - u) * 1.1 + u * u * 2.3), 2.3 + k * k * 1.42 + 2 * k * u * .15 - u * u * .14 - .05, 1.95]; };
  const roof = {Sleep: arc(2.1, 2.05, 1.86, PI, 0), Library: swag(4.4, 3.02, 2.02, 6, .07), Recovery: swag(4.6, 2.92, 1.74, 5, .07), Sauna: arc(1.8, 1.95, 1.96, PI * 1.12, -PI * .12), Massage: [...Array(25)].map((_, i) => curve(-1 + i / 12)), 'Travel Agency': swag(4.5, 2.86, 1.7, 5), 'Game House': [...Array(57)].map((_, i) => { const a = PI / 2 - .62 - i / 56 * (2 * PI - 1.24); return [Math.cos(a) * 2.36, 2.66 + Math.abs(Math.sin(i * PI / 4)) * -.12, Math.sin(a) * 2.36 - .2]; })};
  for (const n in roof) { const [x, z, q] = W.PLACES[n], c = Math.cos(q), d = Math.sin(q), pts = roof[n].map(([a, b, e]) => new T.Vector3(x + (a * c + e * d) * K, b * K, z + (e * c - a * d) * K)); cord(pts); line(pts, .34); }

  // ---------- wreaths that open with the doors, bows on the lanterns, candy canes, hats for the two guests
  for (const n in leaves) { const m = fuse(wreath(.21)); m.position.set(.5, 1.12, .13); m.userData.deco = 1; leaves[n].add(m); }
  for (const [x, z] of [[-1.6, 16.2], [1.6, 16.2], [-1.6, 11.6], [1.6, 11.6], [-1.6, 7.6], [1.6, 7.6]]) still.add(at(bow(.75), x, .62, z + .33));
  for (const [x, z] of [[-1.55, 13.9], [1.55, 13.9], [-1.55, 18.0], [1.55, 18.0]]) still.add(at(cane(), x, .02, z, x < 0 ? 0 : PI));
  couple.forEach(f => { const h = fuse(hat()); h.position.set(0, 1.7, -.04); h.rotation.x = -.12; f.add(h); });
  // the slim trees in the flower beds get lights and a little star
  for (const [a1, a2, r1, r2] of W.BEDS) { if (r2 < 13) continue; const r = r1 + (r2 - r1) * .72, e = Math.asin(Math.min(.95, 2.3 / r)); for (const a of [a1 + e, a2 - e]) { const x = Math.cos(a) * r, z = Math.sin(a) * r, p = []; for (let i = 0; i <= 60; i++) { const k = i / 60, y = -.82 + k * 1.7, R = .36 * Math.sqrt(1 - y * y) * .9 + .03, q = k * 4 * 2 * PI; p.push(new T.Vector3(x + Math.cos(q) * R, .15 + (1.25 + y * 1.044) * .9, z + Math.sin(q) * R)); } line(p, .34); still.add(at(sph(.1, GOLD), x, 2.24, z)); } }
  sc.add(fuse(still));
  tree.children.forEach(m => m.updateMatrixWorld()); sc.add(fuse(tree));

  // ---------- the bulbs: two sets that breathe in turn, and a soft shine around them after dark
  const COL = ['#FFE6A8', '#EE5A50', '#FFC24D', '#7DBE74'].map(c => new T.Color(c)), ball = new T.SphereGeometry(.062, 8, 6), o = new T.Object3D(), sets = [0, 1].map(k => { const l = bulbs.filter((_, i) => i % 2 === k), m = new T.InstancedMesh(ball, new T.MeshBasicMaterial(), l.length); l.forEach(([p, n], i) => { o.position.copy(p); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, COL[n % 4]); }); m.frustumCulled = false; sc.add(m); return m; });
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, '#ffffff66'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const P = new T.BufferGeometry(); P.setAttribute('position', new T.Float32BufferAttribute(bulbs.flatMap(([p]) => p.toArray()), 3)); P.setAttribute('color', new T.Float32BufferAttribute(bulbs.flatMap(([, n]) => COL[n % 4].toArray()), 3));
  const shine = new T.Points(P, new T.PointsMaterial({size: 1, map: new T.CanvasTexture(c), vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending})); shine.frustumCulled = false; shine.visible = false; sc.add(shine);
  const pool = new T.Mesh(new T.PlaneGeometry(8.4, 8.4).rotateX(-PI / 2), new T.MeshBasicMaterial({map: shine.material.map, color: '#FFB860', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending})); pool.position.set(X, .16, Z); pool.visible = false; sc.add(pool);
  let t = 0;
  return {hello: 'Happy New Year', step(dt, glow) { if (!calm) t += dt; sets.forEach((m, i) => m.material.color.setScalar(.82 + .3 * Math.sin(t * 1.5 + i * PI))); shine.visible = pool.visible = glow > .05; shine.material.opacity = glow * (.62 + .1 * Math.sin(t * 1.5)); pool.material.opacity = glow * .4; }};
}
