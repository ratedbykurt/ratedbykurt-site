import {getStore} from '@netlify/blobs';
import {randomInt, createHash} from 'node:crypto';
import {VOTE} from '../../world/data.js';

export const config = {path:'/api/town',rateLimit:{action:'rate_limit',aggregateBy:['ip','domain'],windowSize:60,windowLimit:12}};
const choices = VOTE.list.map(v=>v.id);
const poll = 'poll-'+VOTE.id;
// Final legacy counters recorded during cutover. Never let analytics change new votes.
const baseline = {'1':{boots:1}};
const answer = (body,status=200)=>Response.json(body,{status,headers:{
 'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'
}});
const hash = text=>createHash('sha256').update(text).digest('hex');
async function once(store,key,value) {
  const {modified} = await store.setJSON(key,value,{onlyIfNew:true});
  if (modified) return value;
  const previous = await store.get(key,{type:'json'});
  if (!previous) throw new Error('Try again');
  return previous;
}
async function counts(store) {
  const {blobs} = await store.list();
  const totals=choices.map(id=>baseline[VOTE.id]?.[id] || 0);
  for (const {key} of blobs) {
    if(!key.startsWith(poll+'-result-')) continue;
    const index=choices.indexOf(key.slice((poll+'-result-').length).split('~')[0]);
    if(index>=0) totals[index]++;
  }
  return totals;
}
export async function handle(request,connect) {
  try {
    const origin='https://ratedbykurt.com';
    if(new URL(request.url).origin!==origin) return answer({},403);
    if(request.method==='GET') return answer({poll:VOTE.id,counts:await counts(connect(poll))});
    if(request.method!=='POST') return answer({},405);
    if(request.headers.get('origin')!==origin) return answer({},403);
    if(request.headers.get('content-type')!=='application/json') return answer({},415);
    if(Number(request.headers.get('content-length'))>256) return answer({},413);
    const raw=await request.text();
    if(raw.length>256) return answer({},413);
    let data;
    try { data=JSON.parse(raw); } catch { return answer({},400); }
    if(typeof data?.id!=='string'|| !/^[0-9a-f]{32}$/.test(data.id)) return answer({},400);
    if(data.action==='spin' && Object.keys(data).length===2){
      const prize=await once(connect('town-preview'),'preview/'+hash('spin/'+data.id),{slot:randomInt(5)});
      return answer({slot:prize.slot,preview:true});
    }
    if(data.action!=='vote'||data.poll!==VOTE.id||!choices.includes(data.choice)||Object.keys(data).length!==4) return answer({},400);
    const store=connect(poll), id=hash(poll+'/'+data.id);
    const saved=await once(store,poll+'/receipt/'+id,{choice:data.choice});
    // A retry repairs an interrupted index write without counting another ballot.
    await store.set(poll+'-result-'+saved.choice+'~'+id,'1',{onlyIfNew:true});
    return answer({choice:saved.choice,poll:VOTE.id});
  } catch { return answer({error:'temporarily unavailable'},503); }
}
export default request=>handle(request,name=>getStore({name,consistency:'strong'}));
