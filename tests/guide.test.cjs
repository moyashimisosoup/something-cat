const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const G=require("../guide.js"),cat=require("../cat.js"),R=require("../reading.js"),D=require("../reading-data.js");
const data={grades:D.grades,words:R.parse(D.words)};
const every=[...Object.values(G.TOPICS).flatMap(t=>Object.values(t).flat()),...G.FISH_AFTER,...Object.values(G.TASTE).flatMap(t=>[...t.words,...t.after]),...Object.values(G.HINTS).flat()];
const lcg=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
test("each line is short, and no kanji is left without a reading",()=>{
 for(const x of every){assert.ok([...x].length<=44,x);assert.ok(!R.isHan.test(R.layout(x,"kana",data)[0].text),x+" -> "+R.layout(x,"kana",data)[0].text);}
});
test("grown-ups get a plain announcement, never an explanation",()=>{
 const said=new Set();for(let s=1;s<400;s++){const g=G.create({random:lcg(s*7919)});const x=g.before({kind:"poem_created",poemKind:"haiku"});if(x)said.add(x);}
 assert.ok(said.size>1);for(const x of said)assert.ok(G.TOPICS.haiku.say.includes(x));
 assert.equal(G.create({random:()=>0}).before({kind:"mood_line",mood:"buddhist"}),null);
});
test("children get explanations that fit their year",()=>{
 const seen=band=>{const out=new Set();for(let s=1;s<600;s++){const x=G.create({random:lcg(s*7919)}).before({kind:"poem_created",poemKind:"haiku"},{band});if(x)out.add(x);}return out;};
 const t=G.TOPICS.haiku,low=seen("low"),mid=seen("mid"),high=seen("high");
 assert.ok(low.has(t.low[0])&&!low.has(t.mid[0])&&!low.has(t.high[0]));assert.ok(mid.has(t.mid[0])&&!mid.has(t.high[0]));assert.ok(high.has(t.high[0]));
 for(const topic of Object.keys(G.TOPICS))assert.ok(G.explanations(topic,"low").length,topic);
});
test("introductions leave room between them",()=>{
 const g=G.create({random:()=>0}),m={kind:"waka_quote"};
 const got=Array.from({length:7},()=>!!g.before(m,{band:"low"}));assert.deepEqual(got,[true,false,false,true,false,false,true]);
});
test("the topic comes from what was really said",()=>{
 assert.equal(G.topicOf({kind:"daily_topic",dailyTopicId:"knowledge:thales"},{pool:()=>"philosophy"}),"philosopher");
 assert.equal(G.topicOf({kind:"daily_topic",dailyTopicId:"x"},{pool:()=>"trivia"}),null);
 assert.equal(G.topicOf({kind:"word"}),null);assert.equal(G.topicOf({kind:"ordinary"}),null);assert.equal(G.topicOf(null),null);
 assert.equal(G.topicOf({kind:"poem_created",poemKind:"toString"}),null);
});
test("a season word is named only when the poem has one, and only for children",()=>{
 const g=G.create({random:()=>0}),m={kind:"poem_created",poemKind:"haiku",kigo:"おでん",poemSeason:"冬"};
 assert.equal(g.after(m,{band:"mid"}),"今の俳句は、「おでん」が冬の言葉だよ。");assert.equal(g.after(m),null);assert.equal(g.after({...m,kigo:null},{band:"mid"}),null);
});
test("loved words are enormous and disliked ones small",()=>{
 for(const x of G.TASTE.like.words)assert.equal(cat.speechStyle(x),"fish");for(const x of G.TASTE.dislike.words)assert.equal(cat.speechStyle(x),"small");
 assert.equal(cat.speechStyle("にゃ。"),"normal");assert.equal(cat.speechStyle(""),"normal");
});
test("fish turn up steadily once treats are on, and other speech keeps its place",()=>{
 const count=treats=>{const random=lcg(11);let n=0,taste=0,all=0,now=Date.UTC(2026,11,20);
  for(let p=0;p<60;p++){const store=new Map();const memory=cat.createMemory({storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},clock:()=>now,random});
   const s=cat.createSpeaker(random,memory,{treats,clock:()=>now,onEmit:(t,m)=>{all++;if(m.kind==="fish_shout")n++;if(m.kind==="taste")taste++;}});for(let i=0;i<40;i++){now+=9000;s.next("tap",null,{});}}
  return [n/all,taste/all];};
 const [f0,t0]=count(false),[f1,t1]=count(true);assert.equal(t0,0);assert.ok(f1>f0*2&&f1>.025&&f1<.07,String(f1));assert.ok(t1>.008&&t1<.04,String(t1));
});
test("the page loads and publishes the file",()=>{
 const root=path.join(__dirname,"..");assert.match(fs.readFileSync(path.join(root,"index.html"),"utf8"),/guide\.js" defer><\/script>\s*<script src="trivia\.js"[^]*<script src="cat\.js"/);
 assert.match(fs.readFileSync(path.join(root,"scripts/stage-site.sh"),"utf8"),/ guide\.js trivia\.js /);
});
test("the cat may ask one to five times whether the answer is wanted, and often does not ask",()=>{
 const seen=new Map();for(let s=1;s<4000;s++){const l=G.tease({random:lcg(s*7919)});assert.equal(new Set(l).size,l.length);if(l.length)assert.ok(G.TEASE.first.includes(l[0]));if(l.length>1)assert.equal(l[1],"本当に知りたい？");seen.set(l.length,(seen.get(l.length)||0)+1);}
 assert.deepEqual([...seen.keys()].sort(),[0,1,2,3,4,5]);assert.ok(seen.get(0)/3999>.65&&seen.get(0)/3999<.75);
 const R=require("../reading.js"),D=require("../reading-data.js"),data={grades:D.grades,words:R.parse(D.words)};
 for(const x of [...G.TEASE.first,...G.TEASE.more])assert.ok(!R.isHan.test(R.layout(x,"kana",data).map(p=>p.text).join("")),x);
});
test("the glass asks each time until the doubts run out, and not again for the same topic",()=>{
 const cat=require("../cat.js"),el=()=>({hidden:true,on:{},setAttribute(){},removeAttribute(){},hasAttribute:()=>false,focus(){},addEventListener(k,f){this.on[k]=f;}}),nodes={},doc={addEventListener(){},activeElement:null};
 const root={hidden:true,isConnected:true,ownerDocument:doc,contains:()=>false,querySelector:q=>nodes[q]??=el()},calls=[];let left=0;
 const p=cat.createLookupPanel(root,{introduce:first=>{calls.push(first);if(first)left=2;return left-->0;}}),press=()=>nodes["#lookup-toggle"].on.click(),open=()=>!nodes["#lookup-panel"].hidden;
 p.update({label:"a",note:"n",search:"s"});press();assert.ok(!open());press();assert.ok(!open());press();assert.ok(open());press();assert.ok(!open());
 press();assert.ok(open());press();p.update({label:"b",note:"n",search:"s"});press();assert.ok(!open());assert.deepEqual(calls,[true,false,false,false,true]);
});
