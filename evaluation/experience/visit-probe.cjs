"use strict";
// Editorial diagnostic, not a browser test. Fixed interval taps, no commands,
// idle spawns, anatomical shortcuts, reduced motion or rendering latency.
const C=require("../../cat.js"),D=require("../../daily-topic.js");
function simulate(interval){
 const result={interval,visits:365,spoken:0,firstDaily:0,extraVisits:0,extraWord:0,firstGreeting:0};
 for(let i=0;i<365;i++){
  let seed=12222026+i,now=new Date(2026,0,i+1,12).getTime(),end=Infinity,origins=0;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),clock=()=>now;
  const memory=C.createMemory({clock}),meta=C.createMetaMemory({clock}),gate=C.createSpeechGate({clock,random});
  const rest=C.createRestController({clock,random});
  const speaker=C.createSpeaker(random,memory,{clock,dailyTopic:D.create({clock,random}),
   metaSpeaker:C.createMetaSpeaker(meta,{clock,random}),relationship:C.createRelationshipSpeaker(meta,{random}),
   onEmit:(text,m)=>meta.speech(text,m)});
  for(let j=0;j<5;j++){
   const target=now+(j?interval:0);
   if(end<=target){now=end;gate.display("");end=Infinity;}
   now=target;meta.touch({region:"body",resting:rest.status().resting});
   const r=rest.touch("tap",memory.mood(random));
   if(r.kind==="rest_start")meta.rest();
   if(!gate.permit({resting:r.resting,special:!r.normal&&!!r.text})){memory.record("",{kind:"quiet_touch"});meta.silent();continue;}
   const text=r.normal?speaker.next("tap","body"):speaker.interject(r.text,{kind:r.kind});
   if(!text){meta.silent();continue;}
   const m=memory.snapshot().events.at(-1).meta;
   if(m.kind==="daily_topic"||m.dailyOrigin===true){
    if(++origins===1)result.firstDaily++;
    if(origins===2){result.extraVisits++;if(m.dailyForm==="word")result.extraWord++;}
   }
   if(m.kind==="relationship"&&m.type==="first")result.firstGreeting++;
   const voice=C.CAT_MURMURS.includes(text)||["contact_murmur","gesture"].includes(m.kind)||m.kind.startsWith("rest_")?"cat":"other";
   result.spoken++;gate.display(text,voice);
   end=now+C.speechHold(text,voice)+(C.speechStyle(text)==="fish"?0:C.speechTypingPlan(text).reduce((s,p)=>s+p.delay,0));
  }
 }
 return result;
}
for(const ms of [2000,5500,10000])console.log(simulate(ms));
console.log("No third line",C.WAKA_CHAINS.filter(x=>x.lines.length===2).map(x=>x.wakaNumber).sort((a,b)=>a-b).join(","));
