"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const H=require("../home.js"),cat=require("../cat.js"),W=require("../world.js");
const root=path.join(__dirname,".."),DAY=86400000,NOW=new Date(2026,11,26,15).getTime();
const box=(rows={})=>{const m=new Map(Object.entries(rows));return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),keys:()=>[...m.keys()]};};
function lived(days=40,lines=60){
 const storage=box();let now=NOW-days*DAY;const clock=()=>now;
 for(let d=0;d<days;d++){
  now=NOW-(days-1-d)*DAY;
  const memory=cat.createMemory({storage,clock}),meta=cat.createMetaMemory({storage,clock});
  W.createWorld({storage,clock}).visit({interacted:true});
  for(let i=0;i<lines;i++){now+=1000;memory.record("今日の話は、"+d+"日目の"+i+"番目だよ。",{kind:i%9?"ordinary":"lesson",word:"Merci."});meta.touch({region:"head"});meta.speech("今日の話だよ。",{kind:"ordinary"});}
 }
 storage.setItem("something-cat.reading.v1","kana");storage.setItem("something-cat.usage.v1.off","1");
 storage.setItem("something-cat.usage.v1",JSON.stringify({version:1,id:"a".repeat(20)}));
 return storage;
}
test("a long acquaintance fits in the address and moves into an empty home",()=>{
 const old=lived(),packed=H.pack(old);assert.ok(packed.startsWith(H.MARK));assert.ok(packed.length<=H.MAX_BYTES*4/3+10,String(packed.length));assert.match(packed,/^#cat=[\w-]+$/);
 const home=box();assert.equal(H.arrive({storage:home,hash:packed,standalone:true}),true);
 const clock=()=>NOW+DAY;
 assert.equal(W.createWorld({storage:home,clock}).snapshot().visitDays,40);
 const a=cat.createMemory({storage:old,clock}).snapshot(),b=cat.createMemory({storage:home,clock}).snapshot();
 for(const k of ["firstAt","lastAt","totalTaps","totalSpoken"])assert.equal(b[k],a[k],k);
 assert.ok(b.events.length>=8);assert.deepEqual(b.events.at(-1),a.events.at(-1));
 assert.equal(cat.createMetaMemory({storage:home,clock}).snapshot().total.touch,40*60);
 assert.equal(home.getItem("something-cat.reading.v1"),"kana");
 assert.equal(home.getItem("something-cat.usage.v1.off"),"1");
 assert.equal(home.getItem("something-cat.usage.v1"),null,"the anonymous number stays behind");
});
test("only a new, empty home on the home screen takes memories in",()=>{
 const packed=H.pack(lived(3,5));
 assert.equal(H.arrive({storage:box(),hash:packed,standalone:false}),false);
 const settled=box({"something-cat.memory.v1":"{}"});assert.equal(H.arrive({storage:settled,hash:packed,standalone:true}),false);assert.equal(settled.keys().length,1);
 for(const hash of ["","#cat=","#cat=%%%","#cat=e30","#other","#cat="+"A".repeat(20000)]){const s=box();assert.equal(H.arrive({storage:s,hash,standalone:true}),false,hash.slice(0,12));assert.equal(s.keys().length,0);}
 const odd="#cat="+Buffer.from(JSON.stringify({v:1,keep:{evil:"x","something-cat.usage.v1.off":"0"}})).toString("base64url");assert.equal(H.arrive({storage:box(),hash:odd,standalone:true}),false);
 assert.equal(H.pack(box()),null);
});
test("the cat asks on a later day, a few lines in, and then keeps quiet for a while",()=>{
 let now=NOW;const storage=box({[W.PROD_KEY]:JSON.stringify({visitDays:1})}),visit=(more={})=>H.create({storage,clock:()=>now,random:()=>0,device:"ios",...more}),talk=v=>{for(let i=1;i<=30;i++)if(v.turn())return i;return 0;};
 assert.equal(talk(visit()),0,"never on the first day");
 storage.setItem(W.PROD_KEY,JSON.stringify({visitDays:2}));
 assert.equal(visit().ask(),null,"not before talking");
 const first=visit();assert.equal(talk(first),H.RULES.turns);assert.equal(talk(first),0,"once a visit");
 now+=13*DAY;assert.equal(talk(visit()),0);
 now+=2*DAY;const second=visit();assert.ok(talk(second));second.opened();
 now+=59*DAY;assert.equal(talk(visit()),0,"after reading how, a longer silence");
 now+=2*DAY;assert.ok(talk(visit()));
 now+=900*DAY;assert.equal(talk(visit()),0,"three times at most");
});
test("a cat already living on the home screen never asks",()=>{
 const storage=box({[W.PROD_KEY]:JSON.stringify({visitDays:9})}),talk=v=>{for(let i=0;i<30;i++)if(v.turn())return true;return false;};
 assert.equal(talk(H.create({storage,device:"android",standalone:true})),false);
 assert.equal(talk(H.create({storage,device:"android"})),false,"the same browser remembers it was added");
 for(const device of ["other","ios-other","android-other"])assert.equal(talk(H.create({storage:box({[W.PROD_KEY]:JSON.stringify({visitDays:9})}),device})),false);
});
test("instructions are offered only where the menus match them",()=>{
 const ios="Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ",android="Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) ";
 const at=(userAgent,maxTouchPoints=5)=>H.platform({userAgent,maxTouchPoints});
 assert.equal(at(ios+"Version/26.1 Mobile/15E148 Safari/604.1"),"ios");
 assert.equal(at("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15"),"ios");
 assert.equal(at("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15",0),"other");
 assert.equal(at(ios+"CriOS/143.0 Mobile/15E148 Safari/604.1"),"ios-chrome");
 assert.equal(at(ios+"Mobile/15E148 Safari Line/15.0"),"ios-other");
 assert.equal(at(ios+"FxiOS/140.0 Mobile/15E148 Safari/605.1.15"),"ios-other");
 for(const device of ["ios","ios-chrome","android"])assert.ok(H.GUIDES[device].steps.length===(device==="android"?3:4)&&H.create({device}).card().home);
 assert.equal(at(android+"Chrome/143.0.0.0 Mobile Safari/537.36"),"android");
 assert.equal(at(android+"Version/4.0 Chrome/143.0 Mobile Safari/537.36 Line/15.0"),"android-other");
 assert.equal(at(android+"SamsungBrowser/28.0 Chrome/130.0 Mobile Safari/537.36"),"android-other");
 assert.equal(at("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36",0),"other");
});
test("the page unpacks before anything reads storage, and publishes its files",()=>{
 const page=fs.readFileSync(path.join(root,"index.html"),"utf8"),stage=fs.readFileSync(path.join(root,"scripts/stage-site.sh"),"utf8");
 assert.equal(page.match(/<script src="([^"]+)"/)[1],"home.js");
 assert.ok(!page.includes("manifest.webmanifest"),"a manifest would replace the address on an iPhone");
 const shots=[...new Set(Object.values(H.GUIDES).flatMap(g=>g.shots.flatMap(s=>[s.src,s.large])).filter(Boolean))];assert.equal(shots.length,6);
 for(const f of ["home.js","manifest.webmanifest",...shots])assert.ok(stage.includes(f),f);
 for(const f of shots)assert.ok(fs.existsSync(path.join(root,f)),f);
 assert.equal(JSON.parse(fs.readFileSync(path.join(root,"manifest.webmanifest"),"utf8")).display,"standalone");
});
test("the everyday address is shorter, still moves the cat, and the news waits to be told",()=>{
 for(const old of [lived(2,3),lived(),lived(400,8)]){
  const packed=H.pack(old,H.EVERYDAY_BYTES);assert.ok(packed&&packed.length<=H.EVERYDAY_BYTES*4/3+10,String(packed?.length));
  const storage=box();assert.equal(H.arrive({storage,hash:packed,standalone:true}),true);
  assert.equal(W.createWorld({storage,clock:()=>NOW+DAY}).snapshot().visitDays,W.createWorld({storage:old,clock:()=>NOW+DAY}).snapshot().visitDays);
  assert.equal(H.create({storage,device:"ios",standalone:true}).news(),H.ARRIVED);
  const again=H.create({storage,device:"ios",standalone:true});assert.equal(again.news(),H.ARRIVED,"kept over a reload until said");
  again.told();assert.equal(H.create({storage,device:"ios",standalone:true}).news(),null);
 }
 assert.equal(H.create({storage:box(),device:"ios",standalone:true}).news(),null);
 for(const device of ["ios","ios-chrome","android"])assert.match(H.create({device}).together(),/思い出/);
});

test("a shared link shows the cat, from a picture that is really published",()=>{
 const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
 const base="https://moyashimisosoup.github.io/something-cat/",image=/property="og:image" content="([^"]+)"/.exec(html)[1];
 assert.ok(image.startsWith(base));
 const file=image.slice(base.length),png=fs.readFileSync(path.join(root,file));
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630]);
 assert.ok(fs.readFileSync(path.join(root,"scripts/stage-site.sh"),"utf8").includes(file));
});
