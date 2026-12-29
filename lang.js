// The site in the visitor's language. The English text stays in the pages; the other languages are laid over it.
// Dictionaries: lang-tr.js, lang-de.js, lang-es.js (home page, articles) and the same names in world/.
// Text without a translation simply stays English, so new text can be added at any time.
// In a dictionary {0} is any text, {0n} a number, {0d} a date, {0t} text that has a translation itself, {0?} the same if it has one.
(() => {
  const NAMES = {en: 'English', tr: 'Türkçe', de: 'Deutsch', es: 'Español'}, LOCALE = {en: 'en-GB', tr: 'tr-TR', de: 'de-DE', es: 'es-ES'};
  const me = document.currentScript, get = () => { try { return localStorage.getItem('rbk.lang'); } catch { return null; } }, set = l => { try { localStorage.setItem('rbk.lang', l); } catch { } };
  const url = new URL(location.href), asked = url.searchParams.get('lang');
  if (NAMES[asked]) { set(asked); url.searchParams.delete('lang'); history.replaceState(history.state, '', url); }
  const auto = () => { for (const l of navigator.languages || [navigator.language || 'en']) { const s = String(l).slice(0, 2).toLowerCase(); if (NAMES[s]) return s; } return 'en'; };
  const saved = NAMES[asked] ? asked : get(), lang = NAMES[saved] ? saved : auto();
  window.KL = s => s; window.KLOCALE = LOCALE.en;

  // ---------- the overlay, started by the dictionary
  window.KLDICT = dict => {
    const norm = s => s.replace(/’/g, "'").replace(/\s+/g, ' ').trim(), has = k => Object.prototype.hasOwnProperty.call(dict, k), cache = new Map();
    const number = s => s.replace(/\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+\.\d+/g, n => n.replace(/[.,]/g, c => c === ',' ? '.' : ','));
    const date = s => { const d = new Date((/^\d/.test(s) ? '' : '1 ') + s + ' 12:00'); return isNaN(d) ? s : d.toLocaleDateString(LOCALE[lang], {...(/^\d/.test(s) ? {day: 'numeric'} : {}), month: 'long', year: 'numeric'}); };
    const word = s => has(s) ? dict[s] : has(s[0]?.toUpperCase() + s.slice(1)) ? dict[s[0].toUpperCase() + s.slice(1)] : null;
    const PRICE = /^[−+-]?(?:[A-Z]{2,3} |[A-Z]{0,3}[€$£])?(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+\.\d+)(?: [A-Z][A-Za-z]{1,2})?$/, KIND = {n: '([−+-]?[€$£]?\\d[\\d.,:]*%?)', d: '((?:\\d{1,2} )?[A-Z][a-z]+ \\d{4})'};
    const rules = Object.keys(dict).filter(k => /\{\d/.test(k)).map(k => { const types = []; let len = 0;
      const re = k.split(/(\{\d[ntd?]?\})/).map(p => { const m = /^\{\d([ntd?]?)\}$/.exec(p); if (m) { types.push(m[1]); return KIND[m[1]] || '(.+?)'; } len += p.length; return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('');
      return {re: new RegExp('^' + re + '$'), types, len, to: dict[k]}; }).sort((a, b) => b.len - a.len || b.types.join('').length - a.types.join('').length);
    // null: no translation
    const look = k => { if (cache.has(k)) return cache.get(k); let out = has(k) ? dict[k] : null;
      if (out == null && PRICE.test(k)) out = number(k);
      if (out == null && /[A-Za-z]/.test(k) && k.length < 700) for (const r of rules) { const m = r.re.exec(k); if (!m) continue;
        const v = r.types.map((t, i) => t === 'n' ? number(m[i + 1]) : t === 'd' ? date(m[i + 1]) : t === 't' ? look(m[i + 1]) ?? word(m[i + 1]) : t === '?' ? word(m[i + 1]) ?? m[i + 1] : PRICE.test(m[i + 1]) ? number(m[i + 1]) : m[i + 1]); if (v.includes(null)) continue;
        out = r.to.replace(/\{(\d)[ntd?]?\}/g, (_, i) => v[i]); break; }
      cache.set(k, out); return out; };
    const tr = s => { if (typeof s !== 'string' || !/[A-Za-z\d]/.test(s)) return null; const raw = s.replace(/’/g, "'"); if (raw.includes('\n') && has(raw)) return dict[raw]; const out = look(norm(s)); return out == null ? null : /^\s*/.exec(s)[0] + out + /\s*$/.exec(s)[0]; };
    window.KL = s => tr(s) ?? s; window.KLOCALE = LOCALE[lang]; document.documentElement.lang = lang;

    // names and wishes that people wrote themselves are never touched
    const OFF = '#me,#pal,.mw span,[data-notr],script,style,textarea,svg', done = new WeakMap(), byClass = (e, s) => { for (const c of e.classList) if (has(c + '|' + s)) return dict[c + '|' + s]; return null; };
    const text = n => { const s = n.data, e = n.parentElement; if (!e || !s.trim() || done.get(n) === s) return; if (e.closest(OFF) || (e.matches('.cov em') && s !== 'Traveller')) return;
      const out = byClass(e, norm(s)) ?? tr(s); if (out != null && out !== s) { done.set(n, out); n.data = out; }
      // an English name keeps its English capitals (i becomes I, not İ)
      if (lang === 'tr' && e.childNodes.length === 1 && e !== document.body) { if ((out == null || out === s) && /[a-z]/.test(s)) e.lang = 'en'; else if (e.lang === 'en') e.removeAttribute('lang'); } };
    const ATTR = ['aria-label', 'placeholder', 'alt', 'title'], attr = (e, a) => { const s = e.getAttribute(a), k = done.get(e) || {}; if (!s || k[a] === s || e.closest('svg')) return; const out = byClass(e, norm(s)) ?? tr(s); if (out != null && out !== s) { k[a] = out; done.set(e, k); e.setAttribute(a, out); } };
    const walk = n => { if (n.nodeType === 3) return text(n); if (n.nodeType !== 1) return; const w = document.createTreeWalker(n, 5); for (let x = n; x; x = w.nextNode()) if (x.nodeType === 3) text(x); else for (const a of ATTR) if (x.hasAttribute(a)) attr(x, a); };
    new MutationObserver(l => { for (const m of l) if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') text(m.target); else attr(m.target, m.attributeName); }).observe(document, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR});
    walk(document.documentElement);
  };

  // ---------- the button
  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.querySelector('header .nav'), top = document.querySelector('header .top nav'), join = document.getElementById('join'), at = nav || top || join; if (!at) return;
    const css = document.createElement('style'); css.textContent = '.lng{appearance:none;-webkit-appearance:none;flex:none;font:600 13px Montserrat,Arial,sans-serif;color:#3D4234;background:#FFFDF9 url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 10 6\'%3E%3Cpath d=\'M1 1l4 4 4-4\' fill=\'none\' stroke=\'%233D4234\' stroke-width=\'1.5\'/%3E%3C/svg%3E") no-repeat right 12px center/9px;border:1px solid #E2D8CB;border-radius:999px;padding:0 28px 0 14px;height:38px;cursor:pointer}'
      + (nav ? '.nav .links{margin-left:auto}.nav .lng{order:3}@media(max-width:760px){.nav{gap:8px}.nav .lng{margin-left:auto}.menu{order:4}}' : top ? '.top nav{display:flex;align-items:center}.top .lng{margin-left:18px}@media(max-width:560px){.top nav a{display:none}}' : '#join{position:relative}#join .lng{position:absolute;right:22px;top:22px;height:44px;z-index:1}');
    if (lang !== 'en') css.textContent += '.st b,.st{letter-spacing:-.02em}@media(max-width:420px){#hud,.bar{gap:4px;padding-left:12px;padding-right:12px}#hud .r,.bar .r{gap:4px}#hud .pill,.bar .pill{padding:9px 9px;font-size:12px;letter-spacing:-.01em}#hud .pill b,.bar .pill b{margin-left:3px}.st{font-size:9.5px}}h1,h2,h3{min-width:0;overflow-wrap:anywhere;-webkit-hyphens:auto;hyphens:auto}'; document.head.append(css);
    const s = document.createElement('select'); s.className = 'lng'; s.setAttribute('data-notr', ''); s.setAttribute('aria-label', {tr: 'Dil', de: 'Sprache', es: 'Idioma'}[document.documentElement.lang] || 'Language');
    for (const l in NAMES) { const o = document.createElement('option'); o.value = l; o.lang = l; o.textContent = NAMES[l]; s.append(o); }
    s.value = document.documentElement.lang in NAMES ? document.documentElement.lang : 'en'; s.onchange = () => { set(s.value); location.reload(); };
    nav ? nav.insertBefore(s, document.getElementById('menu')) : at.append(s);
  });

  if (lang !== 'en') document.write('<script src="' + me.dataset.dict + lang + '.js"><\/script>');
})();
