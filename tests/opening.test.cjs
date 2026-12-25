const {test}=require("node:test");
const assert=require("node:assert/strict");
const cat=require("../cat.js");
function rng(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
function visitor(seed,{opening=true}={}){
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 let t=Date.UTC(2026,11,25,3)+seed*86400000;const clock=()=>t,random=rng(seed*7919+1);
 const memory=cat.createMemory({storage,clock}),meta=cat.createMetaMemory({storage,clock}),kinds=[];
 const speaker=cat.createSpeaker(random,memory,{clock,opening:()=>opening&&cat.isOpening(meta.snapshot()),onEmit:(text,x)=>{kinds.push(text?x.kind+(x.poemKind?":"+x.poemKind:""):"silence");meta.speech(text,x);}});
 return {kinds,memory,meta,touch(){t+=3500;meta.touch();return speaker.next("tap","head",{});}};
}
test("the opening ends after enough touches or on the third earlier day",()=>{
 const s=(touch,days)=>({total:{touch},days:Array(days).fill({})});
 assert.equal(cat.isOpening(s(1,0)),true);
 assert.equal(cat.isOpening(s(cat.OPENING_TOUCHES,2)),true);
 assert.equal(cat.isOpening(s(cat.OPENING_TOUCHES+1,0)),false);
 assert.equal(cat.isOpening(s(5,cat.OPENING_DAYS)),false);
});
test("thirty first touches meet many kinds of speech, whatever the mood",()=>{
 let total=0;const seen=new Set();
 for(let v=1;v<=40;v++){const p=visitor(v);for(let i=0;i<30;i++)assert.notEqual(p.touch(),"");const own=new Set(p.kinds);total+=own.size;own.forEach(k=>seen.add(k));assert.ok(own.size>=10,"visitor "+v+": "+own.size);}
 assert.ok(total/40>=14,"average "+total/40);
 for(const k of ["poem_created:haiku","poem_created:senryu","poem_created:tanka","waka_quote","anecdote","lesson","fish_shout"])assert.ok(seen.has(k),k);
});
test("someone back after a week is greeted before any card",()=>{
 let t=Date.UTC(2026,11,10,3);const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)},clock=()=>t;
 const memory=cat.createMemory({storage,clock}),meta=cat.createMetaMemory({storage,clock});meta.touch();t+=8*86400000;meta.touch();
 assert.equal(cat.isOpening(meta.snapshot()),true);
 const speaker=cat.createSpeaker(()=>0,memory,{clock,opening:()=>true,relationship:cat.createRelationshipSpeaker(meta,{random:()=>0})});
 assert.equal(speaker.next("tap",null,{}),"……おかえり。");
});
test("the touched place can still answer during the opening",()=>{
 const memory=cat.createMemory({clock:()=>0}),kinds=[];
 const speaker=cat.createSpeaker(()=>.1,memory,{clock:()=>0,opening:()=>true,onEmit:(x,meta)=>kinds.push(meta.kind)});
 assert.ok(cat.BODY_CONTACT_LINES.ear.includes(speaker.next("tap","ear",{})));assert.deepEqual(kinds,["contact_murmur"]);
});
test("a chain is finished before the next card is dealt",()=>{
 const p=visitor(3);const lines=[];for(let i=0;i<120;i++)lines.push(p.touch());
 const at=lines.findIndex(l=>cat.WAKA_CHAINS.some(c=>c.lines[0]===l));assert.ok(at>=0);
 const chain=cat.WAKA_CHAINS.find(c=>c.lines[0]===lines[at]);assert.ok(lines.slice(at,at+6).includes(chain.lines[1]));
});
test("the cat does not tire during the opening, and does afterwards",()=>{
 let now=0,opening=true;const rest=cat.createRestController({clock:()=>now,random:rng(1),restedToday:()=>true,opening:()=>opening});
 for(let i=0;i<200;i++){now+=300;assert.equal(rest.touch().kind,"normal");}
 opening=false;const kinds=[];for(let i=0;i<60;i++){now+=300;kinds.push(rest.touch().kind);}
 assert.equal(kinds[0],"normal");assert.ok(kinds.includes("rest_start"));
});
