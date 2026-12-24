"use strict";
const assert=require("node:assert/strict");
const C=require("../../cat.js"),D=require("../../daily-topic.js"),E=require("../../environment.js");
const DAY=86400000;
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
function counter(){return Object.create(null);}
function inc(c,k){c[k]=(c[k]||0)+1;}
const isDaily=m=>m.kind==="daily_topic"||m.dailyOrigin===true;
function annual(year){
 let now,days=0,missed=0,repeat=0,longest=0,run=0,last=null;
 const p=D.create({clock:()=>now}),forms=counter(),entities=counter(),recent=[];
 for(let n=1;;n++){
  const date=new Date(year,0,n,12);if(date.getFullYear()!==year)break;now=date.getTime();days++;
  const q=p.next();assert.ok(q);assert.equal(p.next(),null);
  const m=q.meta;inc(forms,m.dailyForm);inc(entities,m.dailyEntity||m.dailyTopicId);
  const exact=D.TOPICS.some(t=>t.year<year&&t.month===date.getMonth()+1&&t.date===date.getDate());
  if(exact&&!["birthday","anniversary"].includes(m.dailyForm))missed++;
  if(["elapsed","fish","animal","cat","waka"].includes(m.dailyForm)&&recent.slice(-10).includes(m.dailyEntity))repeat++;
  recent.push(m.dailyEntity);run=m.dailyForm===last?run+1:1;last=m.dailyForm;longest=Math.max(longest,run);
 }
 return {year,days,forms,missed,repeat,longest,topEntities:Object.entries(entities).sort((a,b)=>b[1]-a[1]).slice(0,8)};
}
function setup(now,random,storage=null){
 const memory=C.createMemory({clock:now,storage}),meta=C.createMetaMemory({clock:now,storage}),daily=D.create({clock:now,random,storage});
 const env=E.createEnvironment({clock:now,random,earlyIdle:true,seasonal:true});
 const speaker=C.createSpeaker(random,memory,{clock:now,dailyTopic:daily,metaSpeaker:C.createMetaSpeaker(meta,{clock:now,random}),relationship:C.createRelationshipSpeaker(meta,{random}),environmentThought:fresh=>env.afterthought({fresh}),onEmit:(text,m)=>meta.speech(text,m)});
 return {memory,meta,daily,env,speaker};
}
// Direct selector sample, reproduces M28 seed schedule with production providers.
function short(){
 let hits=0,first=0,relationship=0;const sample=[];
 const at=new Date(2026,11,19,12).getTime();
 for(let i=0;i<1000;i++){
  const r=setup(()=>at,rng(12222026+i));for(let j=0;j<5;j++){r.meta.touch();r.speaker.next();}
  const events=r.memory.snapshot().events;if(isDaily(events[0].meta))first++;
  if(events.filter(e=>isDaily(e.meta)).length>1)hits++;
  if(events.some(e=>e.meta.kind==="relationship"))relationship++;
  if(i<3)sample.push(events.map(e=>e.text));
 }
 return {trials:1000,first,hits,relationship,sample};
}
// M38 timing correction: the presenter types first, then holds, so the gate
// must be told the display ended at typing+hold, at that moment -- not at
// the next tap, and not after hold alone (visit-probe.cjs model). Fish
// shouts and single glyphs are not typed. legacy=true reproduces the M37
// mixed numbers for comparison only; do not decide frequency from them.
function displayDuration(text,voice){
 const typing=C.speechStyle(text)==="fish"?0:C.speechTypingPlan(text).reduce((n,p)=>n+p.delay,0);
 return typing+C.speechHold(text,voice);
}
function mixed(year,{legacy=false}={}){
 let now=new Date(year,0,1,12).getTime(),random=rng(year),map=new Map(),store={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)},r=setup(()=>now,random,store);
 const result={year,visits:0,taps:0,spoken:0,silent:0,restStarts:0,dayOrigins:0,overCap:0,duplicateDaily:0,relationship:0,duplicateRelationship:0,worldShown:0,worldAfterthought:0,missingWorld:0,forms:counter(),kinds:counter(),samples:[]};
 for(let n=0;n<60;n++){
  const date=new Date(year,0,1+n*6+(n%4===0?2:0),12);if(date.getFullYear()!==year)break;
  now=date.getTime();if(n%3===0)r=setup(()=>now,random,store);
  const gate=C.createSpeechGate({clock:()=>now,random}),rest=C.createRestController({clock:()=>now,random,storage:store});
  const nTouches=[1,5,30,30][n%4],ids=new Set(),actual=new Set();let lastEnd=-Infinity,rel=0,dayOrigins=0;
  result.visits++;
  if(n%3===1){const a=r.env.spawn();if(a&&r.env.presented(a.event.id)){actual.add(now);result.worldShown++;r.memory.noteEnvironment(a.event.kind);r.meta.environment(a.event.kind);now=a.event.until+9000;}}
  for(let j=0;j<nTouches;j++){
   const target=now+(j===0?0:n%4===3?200:5500);
   if(lastEnd<=target){now=legacy?target:lastEnd;gate.display("");lastEnd=Infinity;}
   now=target;
   const region=["head","body","tail","belly"][j%4],gesture=n%4===3&&j%7===0&&j>0?"rapid":"tap";
   r.meta.touch({region,resting:rest.status().resting});
   const reaction=rest.touch(gesture,r.memory.mood(random));if(reaction.kind==="rest_start"){result.restStarts++;r.meta.rest();}
   const permit=gate.permit({special:!reaction.normal&&!!reaction.text,burst:n%4===3&&j>0,resting:reaction.resting});
   result.taps++;
   if(!permit){r.memory.record("",{kind:"quiet_touch"});r.meta.silent();result.silent++;continue;}
   const text=reaction.normal?(permit==="cat"?r.speaker.catReply(gesture,region):r.speaker.next(gesture,region)):r.speaker.interject(reaction.text,{kind:reaction.kind});
   const e=r.memory.snapshot().events.at(-1);if(!text){result.silent++;continue;}
   const kind=e.meta.kind,voice=C.CAT_MURMURS.includes(text)||kind==="contact_murmur"||kind==="gesture"||kind.startsWith("rest_")?"cat":"other";
   result.spoken++;inc(result.kinds,kind);gate.display(text,voice);lastEnd=now+(legacy?C.speechHold(text,voice):displayDuration(text,voice));
   if(isDaily(e.meta)){dayOrigins++;result.dayOrigins++;inc(result.forms,e.meta.dailyForm);if(ids.has(e.meta.dailyTopicId))result.duplicateDaily++;ids.add(e.meta.dailyTopicId);}
   if(kind==="relationship"){result.relationship++;rel++;}
   if(kind==="world_afterthought"){result.worldAfterthought++;if(!actual.has(e.meta.environmentAt))result.missingWorld++;}
   if(n===1||n===2)result.samples.push({day:n,text,kind});
  }
  if(dayOrigins>1+D.EXTRA_LIMIT)result.overCap++;if(rel>1)result.duplicateRelationship++;
 }
 return result;
}
function report(){return {annual:[annual(2026),annual(2028)],short:short(),mixed:[mixed(2026),mixed(2028)]};}
if(require.main===module)console.log(JSON.stringify(report(),null,2));
module.exports={annual,short,mixed,report,displayDuration,setup,rng,isDaily};
