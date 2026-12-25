const {test}=require("node:test"),assert=require("node:assert/strict");
const W=require("../wonders.js"),cat=require("../cat.js"),guide=require("../guide.js"),R=require("../reading.js"),D=require("../reading-data.js");
const data={grades:D.grades,words:R.parse(D.words)},told=[...W.WONDERS,...W.CREATURES],kana=t=>R.layout(t,"kana",data).map(p=>p.text).join("");
const lines=[...told.flatMap(x=>[x.text,x.catLine]),...W.RIDDLES.flatMap(x=>[x.question,x.answer,x.catLine])];
test("every wonder is short, unique and opens a note with its source",()=>{
 assert.ok(W.WONDERS.length>=50&&W.CREATURES.length>=20&&W.RIDDLES.length>=20);
 assert.equal(new Set([...told,...W.RIDDLES].map(x=>x.id)).size,told.length+W.RIDDLES.length);assert.equal(new Set(told.map(x=>x.text)).size,told.length);
 for(const x of told){const n=[...x.text].length;assert.ok(n>=10&&n<=55,n+x.text);assert.ok(x.fact.length>20,x.id);
  for(const kind of ["trivia","trivia_comment"]){const note=cat.lookupForSpeech(x.text,{kind,knowledgeId:x.id});assert.equal(note.label,x.title);if(x.id.startsWith("wonder:"))assert.ok(note.source&&/^https:\/\//.test(note.reference),x.id);assert.ok(note.note.includes(x.fact));}}
});
test("creatures and riddles show no source line",()=>{
 for(const x of [...W.CREATURES,...W.RIDDLES])assert.ok(x.source===null&&x.reference===null,x.id);
});
test("no kanji is left without a reading",()=>assert.deepEqual(lines.filter(t=>R.isHan.test(kana(t))),[]));
test("readings that used to go wrong",()=>{
 for(const [text,want] of [["南極","なんきょく"],["外国だ。","がいこくだ。"],["大人になる","おとなになる"],["教会がある","きょうかいがある"],["火山がある","かざんがある"],["海峡","かいきょう"]])assert.equal(kana(text).replace(/ /g,""),want);
});
test("a riddle waits for its answer, and the glass does not give it away",()=>{
 const q=W.riddle({random:()=>0}),x=W.RIDDLES[0];assert.equal(q.next,x.question);assert.deepEqual(q.follow.map(e=>e.text),[x.answer,x.catLine]);
 for(const r of W.RIDDLES)assert.ok(!cat.lookupForSpeech(r.question,{kind:"riddle",riddle:"question",knowledgeId:r.id}).note.includes(r.answer),r.id);
 const slow=W.riddle({random:()=>0,asks:["答えを知りたい？","本当に知りたい？"]});assert.deepEqual(slow.follow.map(e=>e.text),["答えを知りたい？","本当に知りたい？",x.answer,x.catLine]);
 for(const e of slow.follow.slice(0,2)){assert.ok(!cat.lookupForSpeech(e.text,e.meta).note.includes(x.answer));assert.equal(guide.topicOf(e.meta),null);}
 assert.ok(cat.lookupForSpeech(x.answer,{kind:"riddle",riddle:"answer",knowledgeId:x.id}).note.includes(x.answer));assert.equal(W.riddle({fresh:()=>false}),null);
});
test("each kind has its own introduction",()=>{
 assert.equal(guide.topicOf(W.utterance("wonder").meta),"wonder");assert.equal(guide.topicOf(W.utterance("creature").meta),"creature");
 const r=W.riddle();assert.equal(guide.topicOf(r.meta),"riddle");assert.equal(guide.topicOf(r.follow[0].meta),null);
});
test("a fish with a story shouts its name, then tells it",()=>{
 assert.equal(W.NAMED.length,11);for(const x of W.NAMED){assert.equal(cat.speechStyle(x.title),"fish");assert.ok(!cat.FISH.some(f=>f.name===x.title));}
 const f=W.fish({random:()=>0});assert.equal(f.meta.kind,"fish_shout");assert.equal(f.follow[0].text,W.NAMED[0].text);
 const note=cat.lookupForSpeech("オジサン",{kind:"fish_shout"});assert.match(note.note,/ひげ/);assert.equal(note.source,null);
});
