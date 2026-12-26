const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const T=require("../today.js"),cat=require("../cat.js"),next=require("../next-visit.js"),R=require("../reading.js"),D=require("../reading-data.js");
const data={grades:D.grades,words:R.parse(D.words)},kana=t=>R.layout(t,"kana",data).map(p=>p.text).join("").replace(/[ \u00a0]/g,"");
const store=(m=new Map())=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)});
const sunday=new Date(2026,11,27,9).getTime(),DAY=86400000;
const forecast=(weathers,{code="130010",days=["2026-12-26","2026-12-27"]}={})=>[{timeSeries:[{timeDefines:days.map(d=>d+"T00:00:00+09:00"),areas:[{area:{name:"北部",code:"000000"},weathers:days.map(()=>"雪")},{area:{name:"x",code},weathers}].reverse()}]}];
const serve=json=>async()=>({ok:true,json:async()=>json});
test("a forecast is put into a few words",()=>{
 for(const [text,phrase,also,kind,brief=null] of [["晴れ","晴れ",null,"sun"],["晴れ　夜のはじめ頃　くもり","晴れのちくもり",null,"sun"],["くもり　時々　晴れ","くもり時々晴れ",null,"cloud"],["くもり　所により　雪","くもり","雪","cloud"],["雨　夜　くもり　所により　雷　を伴う","雨のちくもり",null,"rain"],["くもり　昼過ぎ　から　雪か雨","くもりのち雪か雨",null,"snow"],["晴れ　所により　夜　雨か雪","晴れ","雨か雪","sun"],["雪　所により　雷","雪",null,"snow"],["くもり　時々　晴れ　朝　一時　雪","くもり時々晴れ",null,"snow","雪"],["くもり　後　晴れ　明け方　まで　雪か雨　所により　雷　を伴う","くもりのち晴れ",null,"snow","雪か雨"]]){
  assert.deepEqual(T.shorten(text),{phrase,brief,also,kind},text);
 }
 assert.equal(T.shorten("霧"),null);assert.equal(T.shorten(undefined),null);
});
test("only today's entry is used, for the area of the named town",()=>{
 assert.equal(T.read(forecast(["雨","晴れ"]),"130000",sunday).phrase,"晴れ");
 assert.equal(T.read(forecast(["雨","晴れ"],{days:["2026-12-25","2026-12-26"]}),"130000",sunday),null);
 const two=[{timeSeries:[{timeDefines:["2026-12-27T05:00:00+09:00"],areas:[{area:{code:"110020"},weathers:["雪"]},{area:{code:"110010"},weathers:["晴れ"]}]}]}];
 assert.equal(T.read(two,"110000",sunday).phrase,"晴れ");
 for(const bad of [null,{},[],[{timeSeries:[]}]])assert.equal(T.read(bad,"130000",sunday),null);
});
test("the first words of a day are the date and the weather, once",async()=>{
 let now=sunday;const storage=store(),t=T.create({storage,clock:()=>now,random:()=>0,fetch:serve(forecast(["雨","晴れ"]))});
 assert.ok(t.due());await t.refresh();const q=t.next();
 assert.equal(q.text,"12月27日、日曜日。東京は、晴れだって。ひなたぼっこの日だね。");assert.equal(q.theme.card,"riddle");
 assert.equal(t.next(),null);assert.equal(T.create({storage,clock:()=>now}).next(),null);
 now+=DAY;assert.ok(t.due());assert.match(t.next().text,/^12月28日、月曜日。(?!東京)/);
 assert.equal(T.create({clock:()=>sunday}).next({newcomer:true}).theme,null);
});
test("without a network the date is said alone, and late weather is told once",async()=>{
 const off=T.create({clock:()=>sunday,random:()=>0,fetch:async()=>{throw new Error("offline");}});assert.equal(await off.refresh(),null);
 assert.equal(off.next().text,"12月27日、日曜日。"+T.DAY_LINES[0][0]);assert.equal(off.next(),null);
 const late=T.create({clock:()=>sunday,random:()=>0,fetch:serve(forecast(["雨","くもり"]))});late.next();await late.refresh();
 assert.match(late.next().text,/^東京は、くもりだって。/);assert.equal(late.next(),null);
});
test("the place is chosen by hand, kept in the browser, and the only thing asked for",async()=>{
 const asked=[],m=new Map(),fetch=async(url,o)=>{asked.push([url,o]);return {ok:true,json:async()=>forecast(["雨","雨"],{code:"270000"})};};
 const t=T.create({storage:store(m),clock:()=>sunday,random:()=>0,fetch});const q=await t.choose("270000");
 assert.match(q.text,/^大阪は、雨だって。/);assert.equal(asked[0][0],"https://www.jma.go.jp/bosai/forecast/data/forecast/270000.json");assert.equal(asked[0][1].credentials,"omit");assert.equal(asked[0][1].referrerPolicy,"no-referrer");
 assert.equal(T.create({storage:store(m)}).place,"270000");assert.equal(await t.choose("../x"),null);assert.equal(asked.length,1);
 assert.equal(T.create({storage:{getItem:()=>"{broken",setItem(){throw new Error();}}}).place,T.DEFAULT);
});
test("every prefecture is there, and every line can be read in hiragana",()=>{
 assert.equal(T.PLACES.length,47);assert.equal(new Set(T.PLACES.map(p=>p.id)).size,47);for(const p of T.PLACES)assert.match(p.id,/^\d{6}$/);
 const lines=[...T.THEMES.flatMap(t=>[t.line,t.next]),...Object.values(T.SPECIAL),...Object.values(T.SKY).flat(),...T.DAY_LINES.flat(),...T.PLACES.map(p=>p.town+"は、くもり時々雪か雨だって。ところによって、雨か雪も。"),"雪か雨の時間もあるみたい。"];
 for(const l of lines)assert.ok(!R.isHan.test(kana(l)),kana(l));
 assert.deepEqual(["日曜日","月曜日","火曜日","水曜日","木曜日","金曜日","土曜日","金沢は","神戸は","名古屋は","津は","大津は","津波","二回する"].map(kana),["にちようび","げつようび","かようび","すいようび","もくようび","きんようび","どようび","かなざわは","こうべは","なごやは","つは","おおつは","つなみ","にかいする"]);
});
function visitor({newcomer=false,at=sunday}={}){
 const now=at,storage=store(),clock=()=>now,said=[];const memory=cat.createMemory({storage,clock});
 const speaker=cat.createSpeaker(Math.random,memory,{clock,treats:true,newcomer:()=>newcomer,today:T.create({storage,clock}),onEmit:(text,meta)=>said.push({text,meta})});return {speaker,said};
}
test("after the greeting comes the story of that day of the week",()=>{
 for(let d=0;d<7;d++){
  const v=visitor({at:sunday+d*DAY});for(let i=0;i<3;i++)v.speaker.next("tap",null,{});
  assert.equal(v.said[0].meta.kind,"today");assert.equal(v.said[1].text,T.THEMES[d].line);assert.equal(v.said[2].meta.kind===v.said[1].meta.kind,false);assert.ok(v.said[2].text);
 }
 const v=visitor({newcomer:true});for(let i=0;i<2;i++)v.speaker.next("tap",null,{});assert.equal(v.said[0].meta.kind,"today");assert.notEqual(v.said[1].meta.kind,"day_theme");
});
test("tomorrow's story is announced by its name",()=>{
 assert.match(T.teaser(sunday),/^明日は月曜日/);assert.match(T.teaser(sunday+6*DAY),/^明日は日曜日/);
 const list=next.offers(sunday,T.teaser(sunday)).find(x=>x.when==="tomorrow");assert.ok(list.texts.includes(T.teaser(sunday)));
 const n=next.create({clock:()=>sunday,random:()=>0,teaser:T.teaser});let q=null;for(let i=0;i<10&&!q;i++)q=n.offer({first:true});assert.equal(q.meta.when,"tomorrow");
});
test("the card offers the place and the source, and is published",()=>{
 const info=cat.lookupForSpeech("12月27日、日曜日。",{kind:"today",place:"270000"});assert.equal(info.today,true);assert.equal(info.place,"270000");assert.equal(info.reportable,false);
 const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
 for(const f of ["today.js","kid-notes.js"]){assert.ok(read("index.html").includes(`src="${f}"`));assert.ok(read("scripts/stage-site.sh").includes(f));}
 assert.match(read("cat.js"),/気象庁の予報を、短く言いかえています/);assert.match(read("about-usage.html"),/気象庁/);
});
