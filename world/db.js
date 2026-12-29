// What visitors share: scores for products and wishes on the tree. Google Firestore, free plan, no cookies, no names.
import {DB} from './data.js';
import {store} from './shops.js';
const L = DB.local, ROOT = `projects/${DB.project}/databases/(default)/documents`;   // local: only for tests on this computer
const API = (L ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com') + '/v1/' + ROOT, AUTH = L ? 'http://127.0.0.1:9099/' : 'https://', ID = AUTH + 'identitytoolkit.googleapis.com/v1/accounts:', TK = AUTH + 'securetoken.googleapis.com/v1/token';
export const on = !!(DB.key && DB.project);
const post = async (url, body, token) => { const r = await fetch(url, {method: 'POST', headers: {'Content-Type': 'application/json', ...(token && {Authorization: 'Bearer ' + token})}, body: JSON.stringify(body)}), j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error((j.error || j[0]?.error)?.message || r.status), {status: r.status}); return j; };
// every visitor gets a random number, only made at the first score or wish. slot keeps Kurt's own sign-in apart from it.
// Guest continuity stays on-device. The moderation session lasts only in this page.
const session = slot => {
  let tok = '', till = 0, busy = null, generation = 0, memory = null;
  const read = () => slot ? store.get(slot, null) : memory;
  const write = value => { if (slot) store.set(slot, value); else memory = value; };
  const s = {
    get uid() { return read()?.uid || ''; },
    keep(j, epoch) {
      if (epoch !== generation) throw new Error('signed out');
      tok = j.idToken || j.id_token;
      till = Date.now() + 3e6;
      write({uid: j.localId || j.user_id, r: j.refreshToken || j.refresh_token});
      return tok;
    },
    out() { generation++; tok = ''; till = 0; busy = null; write(null); },
    async login(email, password) {
      s.out();
      const epoch = generation;
      const j = await post(ID + 'signInWithPassword?key=' + DB.key,
                           {email, password, returnSecureToken: true});
      s.keep(j, epoch);
    },
    token(anon) {
      if (tok && Date.now() < till) return Promise.resolve(tok);
      if (busy) return busy;
      const epoch = generation;
      busy = (async () => {
        const old = read();
        if (old?.r) try {
          const j = await post(TK + '?key=' + DB.key, {grant_type:'refresh_token', refresh_token:old.r});
          return s.keep(j, epoch);
        } catch (e) { if (e.status !== 400) throw e; }
        if (!anon) throw new Error('signed out');
        return s.keep(await post(ID + 'signUp?key=' + DB.key, {returnSecureToken:true}), epoch);
      })().finally(() => { if (epoch === generation) busy = null; });
      return busy;
    }
  };
  return s;
};
try { localStorage.removeItem('kw.kurt'); } catch { /* storage disabled */ }
const guest = session('who'), kurt = session(null);
const F = v => typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v} : Number.isInteger(v) ? {integerValue: String(v)} : Array.isArray(v) ? {arrayValue: {values: v.map(F)}} : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, F(x)]))}};
const V = f => 'stringValue' in f ? f.stringValue : 'integerValue' in f ? +f.integerValue : 'doubleValue' in f ? +f.doubleValue : 'booleanValue' in f ? f.booleanValue : 'timestampValue' in f ? f.timestampValue : f.arrayValue ? (f.arrayValue.values || []).map(V) : f.mapValue ? O(f.mapValue.fields) : null, O = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, V(v)]));
const put = (path, data, extra) => ({update: {name: `${ROOT}/${path}`, fields: F(data).mapValue.fields}, ...extra}), now = {updateTransforms: [{fieldPath: 'at', setToServerValue: 'REQUEST_TIME'}]}, fresh = {currentDocument: {exists: false}};
const commit = (writes, t) => post(API + ':commit', {writes}, t);

// ---------- scores: one per visitor and product, a new one replaces the old one
export async function rate(id, v) { const t = await guest.token(true); await commit([put(`scores/${id}_${guest.uid}`, {i: id, v}, now)], t); }
export async function average(id) { const [r] = await post(API + ':runAggregationQuery', {structuredAggregationQuery: {structuredQuery: {from: [{collectionId: 'scores'}], where: {fieldFilter: {field: {fieldPath: 'i'}, op: 'EQUAL', value: {stringValue: id}}}}, aggregations: [{alias: 'n', count: {}}, {alias: 'a', avg: {field: {fieldPath: 'v'}}}]}}), o = O(r.result.aggregateFields); return {n: o.n || 0, a: o.a}; }

// ---------- wishes: they wait in the inbox until Kurt lets them on the tree
// A ten out of ten waits in the same inbox. Its text starts with a star, so nobody mistakes it for a wish.
export const TEN = /^★10 (.{1,24}) ★ (Instagram|TikTok|YouTube):([A-Za-z0-9._-]{1,30})$/;
const board = async t => { const r = await fetch(`${API}/public/wishes?key=${DB.key}`, {cache: 'no-store', headers: t ? {Authorization: 'Bearer ' + t} : {}}); if (r.status === 404) return {l: []}; if (!r.ok) throw new Error(r.status); const j = await r.json(); return {l: O(j.fields).l || [], v: j.updateTime}; };
export const wishes = async () => (await board()).l.filter(w => !w.w);
export const winners = async () => (await board()).l.filter(w => w.w).map(w => w.t);
// gives back the id of the wish, or '' when it stays private
export async function wish(t, c) { const n = store.get('wn', 0); if (n > 9 || /★|https?:|www\.|\.[a-z]{2,}\/|\.com|@/i.test(t)) return ''; const k = await guest.token(true), id = guest.uid + '_' + n; store.set('wn', n + 1); await commit([put('inbox/' + id, {t, c}, {...now, ...fresh})], k); return id; }
export async function claim(name, kind, handle) { const k = await guest.token(true), t = `★10 ${name} ★ ${kind}:${handle}`; if (!TEN.test(t)) throw new Error('name'); for (let n = 9, err; ; n--) try { const id = guest.uid + '_' + n; await commit([put('inbox/' + id, {t, c: 0}, {...now, ...fresh})], k); return id; } catch (e) { if (n < 1 || ![400, 403, 409].includes(e.status)) throw e; } }
export async function unclaim(id, name) { const token = await guest.token(true); await commit([{delete: `${ROOT}/inbox/${id}`}], token); const l = (await board()).l, key = await publicId(id); if (l.some(w => w.k === key)) await commit([put('inbox/' + id, {t: name, c: 0, x: true}, {...now, ...fresh})], token); }
// Keep Firebase document names out of the public tree. This is a pseudonym,
// not an access token. Authorization remains in Firestore rules.
const publicId = async id => {
  if (/^w1-[0-9a-f]{64}$/.test(id)) return id;
  const bytes = new TextEncoder().encode('ratedbykurt/wishes/v1/' + id);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return 'w1-' + Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
};
export async function unwish(id, t, c) {
  const token = await guest.token(true);
  await commit([{delete: `${ROOT}/inbox/${id}`}], token);
  const list = await wishes();
  if (!list.length) return;
  const key = await publicId(id);
  if (list.some(w => w.k === id || w.k === key)) {
    await commit([put('inbox/' + id, {t, c, x: true}, {...now, ...fresh})], token);
  }
}

// ---------- Kurt's own page (wishes.html)
export const desk = {
  signIn: (email, password) => kurt.login(email, password), signOut: () => kurt.out(), ready: () => !!kurt.uid,
  async load() { const t = await kurt.token(), r = await post(API + ':runQuery', {structuredQuery: {from: [{collectionId: 'inbox'}], orderBy: [{field: {fieldPath: 'at'}}], limit: 100}}, t); return {inbox: r.filter(x => x.document).map(x => ({k: x.document.name.split('/').pop(), ...O(x.document.fields)})), l: (await board()).l}; },
  // change the list on the tree and clear the note from the inbox in one go
  async set(k, w) {
    const t = await kurt.token(), b = await board(t), key = await publicId(k);
    // Migrate old entries on the next authorized edit, keeping only public fields.
    const normalized = await Promise.all(b.l.map(async item => ({
      k: await publicId(item.k), t: item.t, c: item.c, ...(item.w && {w: 1})
    })));
    const l = normalized.filter(item => item.k !== key);
    if (w) l.push({k: key, t: w.t, c: w.c, ...(w.w && {w: 1})});
    // the list holds 60: up to 40 winners stay, the oldest wishes make room
    const tens = l.filter(i => i.w).slice(-40), notes = l.filter(i => !i.w).slice(tens.length - 60);
    const writes = [put('public/wishes', {l: [...notes, ...tens]}, {
      currentDocument: b.v ? {updateTime: b.v} : {exists: false}
    })];
    if (k !== key) writes.push({delete: `${ROOT}/inbox/${k}`});
    if (!kurt.uid) throw new Error('signed out');
    await commit(writes, t);
  },
  async drop(k) { await commit([{delete: `${ROOT}/inbox/${k}`}], await kurt.token()); }};
