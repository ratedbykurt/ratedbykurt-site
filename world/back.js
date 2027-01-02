// The phone's back swipe (and the back button) goes one step back inside the world instead of leaving the site.
import {$, page, pop, hooks, closeDialog, closeCast, stopTv} from './shops.js';
const MAX = 8;                      // spare steps kept in the browser history, topped up with every tap
let cur = history.state?.kw ?? 0, going = false;
const push = () => { try { history.pushState({kw: cur + 1}, ''); cur++; } catch { } };
if (history.state?.kw == null) history.replaceState({kw: 0}, '');
if (!cur) push();
for (const n of ['click', 'touchend', 'keydown']) addEventListener(n, e => { if (e.isTrusted && !going && cur < MAX) push(); }, true);
function leave() { going = true; history.go(-cur - 1); setTimeout(() => { location.href = '../'; }, 600); }
function ask() { pop('<h2>Leaving already?</h2><p>Your name, your basket and your scores stay saved on this device.</p><div class="acts"><button data-close>Stay in town</button><button class="lt" style="background:#EFE6DA" id="bye">Leave Kurt’s World</button></div>', 1); $('bye').onclick = leave; }
// one step back: video, side panel, dialog, page, room or activity, and only then the question
function step() {
  if (!$('tv').hidden) return stopTv();
  if (!$('cast').hidden) return closeCast();
  if (!$('veil').hidden) return $('bye') ? leave() : closeDialog();
  const b = !page.hidden && page.querySelector('.bar .pill');
  if (b) return b.href ? leave() : b.click();
  if (!hooks.back?.()) ask();
}
addEventListener('popstate', e => { const n = e.state?.kw; if (n == null || going) return; const fwd = n > cur; cur = n; if (fwd) return; step(); if (!cur && !going) push(); });
