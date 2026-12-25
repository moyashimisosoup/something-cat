const {test}=require("node:test"),assert=require("node:assert/strict");
const Q=require("../requests.js"),cat=require("../cat.js"),R=require("../reading.js"),D=require("../reading-data.js");
const data={grades:D.grades,words:R.parse(D.words)};
function counter(){let now=0;const c=Q.createCounter({clock:()=>now});return {c,tap:(r,gap=400,o)=>{now+=gap;return c.touch(r,o).command;},wait:ms=>{now+=ms;}};}
const steps=q=>Array.from({length:q.times},(_,i)=>q.regions?q.regions[0]:q.pair[i%2]);
test("every recipe is recognised at exactly its last touch",()=>{
 for(const q of Q.COMMANDS){const {tap}=counter(),got=steps(q).map(r=>tap(r));assert.deepEqual(got.slice(0,-1).filter(Boolean),[],q.id);assert.equal(got.at(-1),q.id);}
 for(const q of Q.COMMANDS.filter(q=>q.pair)){const {tap}=counter();assert.equal([...steps(q)].reverse().map(r=>tap(r)).at(-1),q.id);}
});
test("reading between touches, a long press or another place starts again",()=>{
 let t=counter();for(let i=0;i<20;i++)assert.equal(t.tap("ear",5000),null);
 t=counter();for(let i=0;i<4;i++)t.tap("ear");assert.equal(t.tap("ear",400,{long:true}),null);assert.equal(t.tap("ear"),null);
 t=counter();for(let i=0;i<4;i++)t.tap("ear");t.tap("face");assert.equal(t.tap("ear"),null);
 t=counter();for(let i=0;i<4;i++)t.tap("ear");assert.equal(t.tap(null),null);assert.equal(t.tap("ear"),null);
});
test("belly and flank count as one place, and the rest of a flurry is ignored",()=>{
 const t=counter();assert.equal(["belly","body","belly","body","body"].map(r=>t.tap(r)).at(-1),"ask_waka");
 t.c.answered();for(let i=0;i<8;i++)assert.equal(t.tap("ear"),null);t.wait(1000);assert.equal(["ear","ear","ear","ear","ear"].map(r=>t.tap(r)).at(-1),"ask_trivia");
});
function offers(o={}){let now=0;const used=o.used||{};const f=Q.createOffers({used:()=>used,clock:()=>now,random:()=>.5,...o,used:()=>used});return {f,used,wait:ms=>{now+=ms;},until(n=99){for(let i=1;i<=n;i++){const x=f.turn();if(x)return [i,x];}return null;}};}
test("the first offer comes early, tells the way, and follows up until one is tried",()=>{
 const v=offers({opening:()=>true});let [n,x]=v.until();assert.equal(n,Q.RULES.first);assert.equal(x.id,"ask_trivia");assert.ok(x.text.endsWith("耳を続けて5回、さわってみて。"));assert.equal(v.f.asked,"ask_trivia");
 [n,x]=v.until();assert.equal(n,Q.RULES.untried);assert.equal(x.id,"ask_many");assert.ok(x.text.includes("しっぽを続けて10回"));
 v.used.ask_many=1;v.f.done("ask_many");assert.equal(v.f.asked,null);[n,x]=v.until();assert.equal(n,Q.RULES.tried);assert.notEqual(x.id,"ask_many");
});
test("someone who comes often but never asks is reminded once per visit",()=>{
 const v=offers({opening:()=>false});const [,x]=v.until();assert.ok(Q.REMIND.some(r=>x.text.startsWith(r)));const [,y]=v.until();assert.ok(!Q.REMIND.some(r=>y.text.startsWith(r)));
});
test("without a touch it offers at most twice, and never once a recipe has been used",()=>{
 const v=offers();assert.equal(v.f.idle(),null);v.f.turn();assert.ok(v.f.idle());v.f.turn();assert.ok(v.f.idle());v.f.turn();assert.equal(v.f.idle(),null);
 const u=offers({used:{fish:1}});u.f.turn();assert.equal(u.f.idle(),null);
});
test("an offer is forgotten after a while; the harder recipes come later",()=>{
 const v=offers();v.until();v.wait(Q.RULES.askedMs+1);assert.equal(v.f.asked,null);
 const s=offers({used:{ask_trivia:3},random:()=>0,secrets:()=>[{id:"tanka",hint:"秘密"}]});const [,x]=s.until();assert.deepEqual(x,{text:"秘密",id:"tanka"});assert.equal(s.f.asked,null);
});
test("each request brings its own kind of talk and is counted",()=>{
 const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const meta=cat.createMetaMemory({storage}),kinds={ask_trivia:["trivia"],ask_thinker:["trivia"],ask_waka:["waka_quote"],ask_saying:["world_proverb_original","world_proverb_explained"],ask_story:["anecdote"],ask_poem:["poem_created"],ask_word:["word"],ask_fish:["fish_shout"],ask_wonder:["trivia"],ask_culture:["trivia"],ask_creature:["trivia"],ask_riddle:["riddle"]};
 const events=[],s=cat.createSpeaker(Math.random,cat.createMemory({storage}),{treats:true,onEmit:(t,m)=>{events.push(m);meta.speech(t,m);}});
 for(const q of Q.COMMANDS){
  s.interject(q.asks[0]+"　"+q.how,{kind:"request_offer",sequenceHint:q.id});assert.equal(meta.snapshot().commands[q.id].taught,1,q.id);
  if(q.id==="ask_many")continue;
  for(let i=0;i<30;i++){assert.ok(s.command(q.id),q.id);assert.ok(kinds[q.id].includes(events.at(-1).kind),q.id+events.at(-1).kind);}
  assert.equal(meta.snapshot().commands[q.id].used,30);
 }
});
test("doing what the cat asked never sends it to rest",()=>{
 let now=0;const rest=cat.createRestController({clock:()=>now,random:()=>0});for(let i=0;i<60;i++){now+=300;assert.equal(rest.touch("tap","sleepy",{asked:true}).kind,"normal");}
});
test("no kanji is left without a reading",()=>{
 const lines=[...Q.COMMANDS.flatMap(q=>[q.how,q.hint,q.label,...q.asks]),...Q.REMIND,"じゃあ、三つ続けて話すね。","あと2回。","あと5回。"];
 assert.deepEqual(lines.filter(x=>R.isHan.test(R.layout(x,"kana",data).map(p=>p.text).join(""))),[]);
});
