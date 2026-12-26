const {test}=require("node:test"),assert=require("node:assert/strict");
const T=require("../trivia.js"),cat=require("../cat.js"),daily=require("../daily-topic.js"),R=require("../reading.js"),D=require("../reading-data.js");
const data={grades:D.grades,words:R.parse(D.words)},all=[...T.FACTS,...T.THINKERS],lcg=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
test("every line is one breath long and opens a sourced note",()=>{
 assert.ok(T.FACTS.length>=100&&T.THINKERS.length>=30);assert.equal(new Set(all.map(x=>x.id)).size,all.length);assert.equal(new Set(all.map(x=>x.text)).size,all.length);
 for(const x of all){const n=[...x.text].length;assert.ok(n>=10&&n<=52,n+x.text);
  const note=cat.lookupForSpeech(x.text,{kind:"trivia",knowledgeId:x.id});assert.ok(note?.source&&/^https?:/.test(note.reference||""),x.id);assert.equal(note.voice,"もっと知りたい人へ");}
});
test("no kanji is left without a reading, in the lines or the asides",()=>{
 const bare=all.flatMap(x=>[x.text,daily.KNOWLEDGE_ITEMS.find(k=>k.id===x.id).catLine]).filter(t=>R.isHan.test(R.layout(t,"kana",data).map(p=>p.text).join("")));assert.deepEqual(bare,[]);
});
test("an aside is about the same thing, and a used-up list gives way",()=>{
 const u=T.utterance("fact",{random:()=>0,comment:id=>"aside "+id});assert.equal(u.follow[0].text,"aside "+u.meta.knowledgeId);assert.equal(u.follow[0].meta.knowledgeId,u.meta.knowledgeId);
 assert.equal(T.utterance("thinker",{fresh:()=>false}),null);
});
function visit(seed,early,touches){let now=Date.UTC(2026,11,25);const random=lcg(seed*7919),store=new Map(),out=[];
 const memory=cat.createMemory({storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},clock:()=>now,random});
 const s=cat.createSpeaker(random,memory,{treats:true,opening:()=>early,clock:()=>now,onEmit:(t,m)=>out.push(m)});for(let i=0;i<touches;i++){now+=9000;s.next("tap",null,{});}return out;}
const CONTENT=new Set(["trivia","trivia_comment","poem_created","waka_quote","waka_detail","waka_comment","anecdote","anecdote_immediate","mood_line","world_proverb_original","world_proverb_explained","lesson","advice","chain","riddle"]);
test("the first visit starts with a surprise and is mostly things to read",()=>{
 let content=0,trivia=0,n=0;for(let s=1;s<=80;s++){const v=visit(s,true,20);assert.equal(v[0].kind,"trivia");assert.ok(v[0].trivia!=="thinker");for(const m of v){n++;if(CONTENT.has(m.kind))content++;if(m.kind==="trivia")trivia++;}}
 assert.ok(content/n>.65,String(content/n));assert.ok(trivia/n>.2&&trivia/n<.45,String(trivia/n));
});
test("afterwards trivia stays a regular guest",()=>{
 let trivia=0,n=0;for(let s=1;s<=60;s++)for(const m of visit(s,false,40)){n++;if(m.kind==="trivia")trivia++;}assert.ok(trivia/n>.08&&trivia/n<.22,String(trivia/n));
});
