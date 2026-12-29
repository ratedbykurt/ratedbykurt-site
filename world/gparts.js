// Small helpers that the four games in the game house share.
import * as T from 'three';
import * as W from './world.js';
export const PI = Math.PI, {at, box, cyl, sph, tor, limb} = W, G = (...k) => W.G(...k.flat(9));
export const PLUM = '#6B4A63', DEEP = '#4F3549', LILAC = '#D8C7E0', ROSE = '#F1DCE3', BRASS = '#D2AC62', WOOD = '#8A5F45', DARK = '#5E3D33', CREAM = '#FBF5F1', STONE = '#E4DAD6';
export const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
export const basic = (map, o = {}) => new T.MeshBasicMaterial({map, toneMapped: false, ...o}), lit = map => new T.MeshLambertMaterial({map});
export const dyn = m => { m.traverse(o => o.userData.dyn = 1); return m; };
export const plane = (w, h, m) => { const p = dyn(new T.Mesh(new T.PlaneGeometry(w, h), m)); p.receiveShadow = !!m.isMeshLambertMaterial; return p; }, disc = (r, m) => { const p = dyn(new T.Mesh(new T.CircleGeometry(r, 64), m)); p.receiveShadow = !!m.isMeshLambertMaterial; return p; };
export const flat = (o, y = PI / 2) => { o.rotation.x = y; return o; };
export const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// a camera from the open corner of the room, or from any side: q is the direction, h how steep
export const view = (tl, tp, x, y, z, d, h, q = Math.atan2(9.5, 17)) => { const c = Math.cos(h); tl.set(x, y, z); tp.set(x + Math.sin(q) * d * c, y + Math.sin(h) * d, z + Math.cos(q) * d * c); };
// where a mouse ray meets a flat height
const P = new T.Plane(new T.Vector3(0, 1, 0), 0), V = new T.Vector3();
export const hit = (ray, y) => { P.constant = -y; return ray.ray.intersectPlane(P, V) ? V : null; };
export const note = (big, small) => `<p><span class="stk">${big === '' ? '' : `<b id="sn">${big}</b>`}<i id="sl">${small}</i></span></p>`;
export const tell = t => { const e = document.getElementById('sl'); if (e && e.dataset.t !== t) { e.dataset.t = t; e.textContent = t; } };
export const count = t => { const e = document.getElementById('sn'); if (e && e.textContent !== String(t)) e.textContent = t; };
export {T, W};
