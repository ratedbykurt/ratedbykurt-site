import {on, desk, TEN} from './db.js?session=4';
const allowed = window.top === window.self && (
  (location.protocol === 'https:' && ['ratedbykurt.com','www.ratedbykurt.com'].includes(location.hostname)) ||
  ['127.0.0.1','localhost'].includes(location.hostname)
);
const $ = i => document.getElementById(i), PAPER = ['#F6AFC6', '#FAD76B', '#9CCBEA', '#F69E78', '#BCA9E6', '#A9D68E'], say = t => $('m').textContent = t;
const paper = (w, note, ...btns) => { const d = document.createElement('div'), t = document.createElement('p'), r = document.createElement('div'); d.className = 'w'; d.style.setProperty('--p', PAPER[w.c] || PAPER[0]); t.className = 't'; t.textContent = w.t; d.append(t); if (note) { const n = document.createElement('p'); n.textContent = note; d.append(n); }
  for (const [txt, go, l] of btns) { const b = document.createElement('button'); b.textContent = txt; if (l) b.className = 'l'; b.onclick = async () => { r.querySelectorAll('button').forEach(x => x.disabled = true); say(''); try { await go(); await draw(); } catch { say('That did not work. Try again.'); r.querySelectorAll('button').forEach(x => x.disabled = false); } }; r.append(b); } d.append(r); return d; };
const none = t => { const p = document.createElement('p'); p.textContent = t; return p; };
const SITE = {Instagram: 'https://www.instagram.com/', TikTok: 'https://www.tiktok.com/@', YouTube: 'https://www.youtube.com/@'};
const ten = w => { const [, name, kind, handle] = TEN.exec(w.t), d = paper({t: name, c: 1}, `10 of 10. ${kind}: @${handle}`, ['Put the name on the board', () => desk.set(w.k, {t: name, c: 0, w: 1})], ['Delete', () => desk.drop(w.k), 1]), a = document.createElement('a'), p = document.createElement('p'); a.href = SITE[kind] + encodeURIComponent(handle); a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Open the profile and follow ↗'; p.append(a, ' Do this first. The account name is deleted when you decide.'); d.children[1].after(p); return d; };
async function draw() { const {inbox, l} = await desk.load(); if (!desk.ready()) return; $('f').hidden = true; $('s').hidden = false;
  $('a').replaceChildren(...inbox.length ? inbox.map(w => w.x ? paper(w, 'The writer wants this one taken down.', ['Take it down', () => desk.set(w.k)]) : TEN.test(w.t) ? ten(w) : paper(w, '', ['Show it to everyone', () => desk.set(w.k, w)], ['Delete', () => desk.drop(w.k), 1])) : [none('Nothing new right now.')]);
  const tens = l.filter(w => w.w), notes = l.filter(w => !w.w); $('c').replaceChildren(...tens.length ? [...tens].reverse().map(w => paper(w, '', ['Take it down', () => desk.set(w.k), 1])) : [none('No names yet.')]);
  $('b').replaceChildren(...notes.length ? [...notes].reverse().map(w => paper(w, '', ['Take it down', () => desk.set(w.k), 1])) : [none('No wishes yet.')]); }
const signin = t => { $('a').replaceChildren(); $('b').replaceChildren(); $('c').replaceChildren(); $('p').value = '';  $('s').hidden = true; $('f').hidden = false; say(t); };
const limit = 15 * 60 * 1000;
let expires = 0, timer, attempt = 0;
const closeDesk = (message = '') => {
  attempt++;
  clearTimeout(timer);
  expires = 0;
  desk.signOut();
  $('e').value = '';
  $('f').querySelector('button').disabled = false;
  signin(message);
};
function checkTime() {
  if (!expires) return;
  if (Date.now() >= expires) closeDesk('Session expired. Please sign in again.');
  else {
    clearTimeout(timer);
    timer = setTimeout(checkTime, expires - Date.now());
  }
}
function activity() {
  if (!desk.ready() || !expires) return;
  if (Date.now() < expires) expires = Date.now() + limit;
  checkTime();
}
for (const name of ['pointerdown', 'keydown', 'click']) window.addEventListener(name, activity, true);
document.addEventListener('visibilitychange', checkTime);
window.addEventListener('focus', checkTime);
$('f').onsubmit = async e => {
  e.preventDefault();
  const button = $('f').querySelector('button');
  if (!allowed || button.disabled || !on) return;
  button.disabled = true;
  const id = ++attempt;
  say('One moment…');
  const password = $('p').value;
  $('p').value = '';
  try { await desk.signIn($('e').value.trim(), password); }
  catch { if (id === attempt) closeDesk('Sign-in failed. Please try again.'); return; }
  if (id !== attempt) return;
  expires = Date.now() + limit;
  checkTime();
  try { await draw(); if (id === attempt) say(''); }
  catch { if (id === attempt) closeDesk('This account can’t open the wishes.'); }
};
$('o').onclick = () => closeDesk();
window.addEventListener('pagehide', () => { if (allowed) closeDesk(); });
if (!allowed) {
  $('f').remove();
  $('s').remove();
  say('Open the moderation page directly on ratedbykurt.com.');
} else if (on) signin(''); else say('Not connected yet.');
