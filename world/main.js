import {$, hooks, openShop, simple} from './shops.js';
import {SHOPS} from './data.js';
import {atDesk} from './travel.js';
import './back.js';
// nothing to copy, no right-click menu (text boxes still work)
const typing = e => e.target.closest?.('input:not([type=range]),textarea');
for (const n of ['contextmenu', 'copy', 'cut', 'selectstart', 'dragstart']) document.addEventListener(n, e => { if (!typing(e)) e.preventDefault(); });
// a double tap or a pinch must never leave the page zoomed in
for (const n of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), {passive: false});
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, {passive: false});
let tapped = 0; document.addEventListener('touchend', e => { const t = Date.now(); if (t - tapped < 320 && !e.target.closest('button,a,input,textarea')) e.preventDefault(); tapped = t; }, {passive: false});
const slug = s => s.toLowerCase().replace(/ /g, '-'), direct = Object.keys(SHOPS).find(s => slug(s) === location.hash.slice(1));
// a door on the website opens that shop's page at once; the 3D town loads behind it
let up; if (direct) { hooks.guest = true; hooks.wait = new Promise(r => { up = r; }); openShop(direct); }
try { const g = await import('./game.js'); await g.ready(direct); hooks.wait = null; if (hooks.guest && !$('page').hidden && $('veil').hidden && (SHOPS[direct].play || SHOPS[direct].desk && atDesk())) openShop(direct); }
catch (e) { console.warn('3D town not available:', e.message); const open = hooks.guest && !$('page').hidden && !SHOPS[direct].play; hooks.guest = hooks.wait = null; $('intro').remove(); hooks.leave = simple; if (!open) { simple(); if (direct && !SHOPS[direct].play) openShop(direct); } }
up?.();
