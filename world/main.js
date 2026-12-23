import {$, hooks, openShop, simple} from './shops.js';
import {SHOPS} from './data.js';
// nothing to copy, no right-click menu (text boxes still work)
const typing = e => e.target.closest?.('input:not([type=range]),textarea');
for (const n of ['contextmenu', 'copy', 'cut', 'selectstart', 'dragstart']) document.addEventListener(n, e => { if (!typing(e)) e.preventDefault(); });
const slug = s => s.toLowerCase().replace(/ /g, '-'), direct = Object.keys(SHOPS).find(s => slug(s) === location.hash.slice(1));
try { const g = await import('./game.js'); await g.ready(direct); }
catch (e) { console.warn('3D town not available:', e.message); $('intro').remove(); hooks.leave = simple; simple(); if (direct) openShop(direct); }
