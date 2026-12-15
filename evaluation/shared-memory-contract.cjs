// Isolated evaluation only: not staged by scripts/stage-site.sh.
// A reference reducer, not a production API, identity or anti-abuse service.
"use strict";
const GLOBAL_METRICS=new Set(["touch","speech","quiet","rest","haiku","senryu","tanka","waka","revision","lookup","search","reference"]);
const TOPIC_METRICS=new Set(["anecdote","anecdote_lookup","anecdote_search","anecdote_reference"]);
const MAX_BATCH=40;
const exact=(o,keys)=>o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
function createAggregateLab({topicIds=[],clock=Date.now,epoch=clock(),maxSeen=10000}={}){
 const topics=new Set(topicIds),counts=new Map(),seen=new Map();
 const day=ms=>new Date(ms+9*3600000).toISOString().slice(0,10);
 const validId=x=>typeof x==="string"&&/^[a-f0-9]{32}$/.test(x);
 function key(e){return e.metric+(e.topic===null?"":":"+e.topic);}
 function valid(e){return exact(e,["metric","topic"])&&((GLOBAL_METRICS.has(e.metric)&&e.topic===null)||(TOPIC_METRICS.has(e.metric)&&typeof e.topic==="string"&&topics.has(e.topic)));}
 function submit(batch){
  if(!exact(batch,["version","batchId","events"])||batch.version!==1||!validId(batch.batchId)||!Array.isArray(batch.events)||batch.events.length<1||batch.events.length>MAX_BATCH||!batch.events.every(valid))return {ok:false,reason:"invalid"};
  const now=clock();if(!Number.isFinite(now)||now<epoch)return {ok:false,reason:"clock"};
  // Simulated server receipt day, not a client-supplied timestamp.
  const signature=JSON.stringify(batch.events),prior=seen.get(batch.batchId);
  if(prior)return prior.signature===signature?{ok:true,duplicate:true}:{ok:false,reason:"id_conflict"};
  if(seen.size>=maxSeen)return {ok:false,reason:"capacity"};
  const d=day(now),increments=new Map();
  for(const e of batch.events){const k=key(e);increments.set(k,(increments.get(k)||0)+1);}
  for(const [k,n] of increments){const v=counts.get(k)||{total:0,days:new Map()};if(!Number.isSafeInteger(v.total+n))return {ok:false,reason:"overflow"};}
  for(const [k,n] of increments){const v=counts.get(k)||{total:0,days:new Map()};v.total+=n;v.days.set(d,(v.days.get(d)||0)+n);counts.set(k,v);}
  seen.set(batch.batchId,{signature,at:now});return {ok:true,duplicate:false};
 }
 function read(metric,topic=null){
  if(!valid({metric,topic}))return null;
  const now=clock();if(!Number.isFinite(now)||now<epoch)return null;
  const v=counts.get(key({metric,topic})),d=day(now);
  return {scope:"lab",metric,topic,from:epoch,asOf:now,day:d,total:v?.total||0,today:v?.days.get(d)||0};
 }
 return {submit,read};
}
module.exports={createAggregateLab};
