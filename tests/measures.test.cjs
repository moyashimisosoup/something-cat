"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const M=require("../measures.js"),W=require("../wonders.js"),cat=require("../cat.js"),guide=require("../guide.js");
const R=require("../reading.js"),D=require("../reading-data.js");
const every=[...M.AMOUNTS.values()].flatMap(a=>[false,true].flatMap(plain=>M.candidates(a.id,plain).flatMap(u=>[0,.99].map(r=>({a,u,text:M.phrase(a,u,()=>r)})))));

test("every measured story exists, and a cat's thing fits each of them",()=>{
 const ids=new Set([...W.WONDERS,...W.CULTURE].map(x=>x.id));
 for(const id of M.AMOUNTS.keys()){assert.ok(ids.has(id),id);assert.ok(M.candidates(id,false).length,id);}
 assert.equal(new Set(M.UNITS.map(u=>u.id)).size,M.UNITS.length);
});
test("there are fifty ways and more for a cat to measure",()=>{
 const ways=M.UNITS.filter(u=>!u.plain).flatMap(u=>["length","weight","area","years"].filter(k=>u[k]));
 assert.ok(ways.length>=50,String(ways.length));
});
test("counts are divided, not written down",()=>{
 const at=(id,unit)=>M.phrase(M.AMOUNTS.get(id),M.UNITS.find(u=>u.id===unit),()=>0);
 assert.equal(at("wonder:baikal","katsuobushi"),"かつおぶしは20センチくらいだから、8500本ぶんの深さだよ。");
 assert.equal(at("wonder:mauna-kea","fuji"),"富士山は3776メートルだから、2.7倍くらいの高さだよ。");
 assert.equal(at("wonder:blue-whale","elephant"),"アフリカゾウは6トンだから、25頭ぶんの重さだよ。");
 assert.equal(at("wonder:pando","dome"),"東京ドームは4.7万平方メートルだから、9.2個ぶんの広さだよ。");
 assert.deepEqual([1.54,10.4,849,9960,12345,349000000].map(M.number),["1.5","10","850","1万","1.2万","3.5億"]);
});
test("a cat's things come up twice as often as people's",()=>{
 let s=7;const random=()=>(s=(s*16807)%2147483647)/2147483647;let cats=0,all=0;
 for(let i=0;i<6000;i++){const c=M.compare("wonder:baikal",{random});all++;if(!M.UNITS.find(u=>u.id===c.measure).plain)cats++;}
 assert.ok(Math.abs(cats/all-2/3)<.03,String(cats/all));
});
test("the lines are short, readable and never repeat what the story just said",()=>{
 const data={grades:D.grades,words:R.parse(D.words)};
 for(const {a,u,text} of every){assert.ok([...text].length<=55,text);assert.doesNotMatch(text,/NaN|undefined|Infinity|^0(?!\.)|、0/);assert.ok(!a.skip.includes(u.id));
  assert.doesNotMatch(R.layout(text,"kana",data).map(p=>p.text).join(""),/[一-龠]/,text);}
});
test("the line explains itself, and the glass keeps to the story",()=>{
 const told=W.utterance("wonder",{random:()=>0,fresh:t=>t===W.WONDERS[0].text||!W.WONDERS.some(x=>x.text===t||x.ask===t)});
 const line=told.follow.find(e=>e.meta.measure);assert.match(line.text,/は.+だから、/);
 const note=cat.lookupForSpeech(line.text,line.meta);assert.equal(note.label,W.WONDERS[0].title);assert.ok(note.note.includes(require("../kid-notes.js").note(W.WONDERS[0].id)));assert.doesNotMatch(note.note,/割り算/);
 assert.equal(guide.topicOf(line.meta),null);
});
