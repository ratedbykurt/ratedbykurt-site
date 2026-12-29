import {BlobsServer} from '@netlify/blobs/server';
import {getStore} from '@netlify/blobs';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {handle} from '../netlify/functions/town.mjs';
import {VOTE} from '../world/data.js';

const directory=await mkdtemp(join(tmpdir(),'town-test-'));
const server=new BlobsServer({directory,token:'local'});
const {port}=await server.start();
try {
 const connect=()=>getStore({name:'town-actions',apiURL:'http://127.0.0.1:'+port,siteID:'demo',token:'local',consistency:'strong'});
 const url='https://ratedbykurt.com/api/town';
 const call=(body,origin='https://ratedbykurt.com')=>handle(new Request(url,body?{
   method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(body)
 }:{}),connect);
 const json=async data=>{const res=await call(data);assert.equal(res.status,200);return res.json()};
 const a={id:'a'.repeat(32),action:'vote',choice:VOTE.list[0].id,poll:VOTE.id};
 const before=await json();
 assert.equal((await call(a,'https://example.invalid')).status,403);
 assert.equal((await call({...a,choice:'bad'})).status,400);
 assert.equal((await call({...a,poll:'expired'})).status,400);
 assert.equal((await call({...a,extra:1})).status,400);
 assert.equal((await call({...a,id:'short'})).status,400);
 assert.equal((await json(a)).choice,a.choice);
 assert.equal((await json({...a,choice:VOTE.list[1].id})).choice,a.choice);
 const after=await json();
 assert.deepEqual(after.counts,before.counts.map((v,i)=>i===0?v+1:v));
 const spin={action:'spin',id:'b'.repeat(32)};
 const first=await json(spin);
 assert.ok(first.preview && first.slot>=0 && first.slot<5);
 assert.deepEqual(first,await json(spin));
 assert.equal((await call({...spin,slot:1})).status,400);
 assert.equal((await call({...spin,action:'redeem'})).status,400);
 console.log('PASS: isolated vote, duplicate, tally, origin, validation, stable preview spin, no redemption');
} finally { await server.stop(); await rm(directory,{recursive:true,force:true}); }
