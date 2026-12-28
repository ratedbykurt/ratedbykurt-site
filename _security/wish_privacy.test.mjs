// Node 24, no network. Use synthetic data with the release database adapter.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source = readFileSync(new URL('../world/db.js', import.meta.url), 'utf8')
  .replace("import {DB} from './data.js';", "const DB={key:'demo',project:'demo'};")
  .replace("import {store} from './shops.js';", "const store={get:k=>store[k],set:(k,v)=>store[k]=v};");
const {desk, unwish} = await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
let board = {}, writes = [];
globalThis.fetch = async (url, opts) => {
  if (url.includes('identitytoolkit.googleapis.com')) return Response.json({localId:'demo', idToken:'demo',refreshToken:'demo'});
  if (url.includes('/public/wishes?')) return Response.json(board);
  assert.ok(url.endsWith(':commit'));
  const batch = JSON.parse(opts.body).writes;
  writes.push(batch);
  if (batch[0].update?.name.endsWith('/public/wishes')) board = {...batch[0].update,updateTime:'demo-version'};
  return Response.json({});
};
const items = () => board.fields.l.arrayValue.values.map(v=>v.mapValue.fields);
const key = i => items()[i].k.stringValue;
await desk.signIn('demo@example.invalid','demo');
await desk.set('demo_0',{t:'First',c:0});
assert.equal(writes[0][0].currentDocument.exists,false);
assert.ok(writes[0][1].delete.endsWith('inbox/demo_0'));
assert.match(key(0),/^w1-[a-f0-9]{64}$/);
const first = key(0);
items()[0].k.stringValue='demo_0';
await unwish('demo_0','First',0);
assert.equal(writes.at(-1)[0].update.fields.x.booleanValue,true);
await desk.set('demo_1',{t:'Second',c:1});
assert.equal(writes.at(-1)[0].currentDocument.updateTime,'demo-version');
assert.equal(first,key(0));
assert.notEqual(first,key(1));
assert.ok(!JSON.stringify(board.fields).includes('demo_'));
await unwish('demo_0','First',0);
assert.equal(writes.at(-1)[0].update.fields.x.booleanValue,true);
await desk.set('demo_0');
assert.equal(items().length,1);
assert.equal(items()[0].t.stringValue,'Second');
await desk.set(key(0));
assert.equal(writes.at(-1).length,1);
assert.equal(items().length,0);
desk.signOut();
await assert.rejects(desk.set('demo_1'));
console.log('PASS: publish, legacy migration, unique public keys, withdrawal, moderation, logout');
