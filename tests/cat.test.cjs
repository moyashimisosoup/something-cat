const { test } = require("node:test");
const assert = require("node:assert/strict");
const { PHRASES, choosePhrase } = require("../cat.js");
test("initial selection reaches both ends", () => {
  assert.equal(choosePhrase(-1, () => 0).index, 0);
  assert.equal(choosePhrase(-1, () => .999999).index, PHRASES.length - 1);
});
test("all possible draws exclude the previous phrase", () => {
  for (let previous = 0; previous < PHRASES.length; previous++) {
    const seen = new Set();
    for (let i = 0; i < PHRASES.length - 1; i++) {
      const next = choosePhrase(previous, () => (i + .5) / (PHRASES.length - 1));
      assert.notEqual(next.index, previous);
      assert.equal(next.text, PHRASES[next.index]);
      seen.add(next.index);
    }
    assert.equal(seen.size, PHRASES.length - 1);
  }
});
test("phrases are unique and nonempty", () => {
  assert.equal(new Set(PHRASES).size, PHRASES.length);
  assert.ok(PHRASES.every(p => p.trim().length > 0));
});

const { EXTRA, GROUPS, CHAINS, compose, createSpeaker } = require("../cat.js");
test("compositional variants are at least ten thousand and exactly 24000 distinct", () => {
 const set = new Set();
 for (const g of GROUPS) for (const a of g.slots[0]) for (const b of g.slots[1]) for (const c of g.slots[2]) set.add(compose(g,[a,b,c]));
 assert.equal(set.size,24000);
});
test("all text variants and authored sequences total 24162", () => {
 const set = new Set([...PHRASES,...EXTRA,...CHAINS.flatMap(c=>c.lines)]);
 for (const g of GROUPS) for (const a of g.slots[0]) for (const b of g.slots[1]) for (const c of g.slots[2]) set.add(compose(g,[a,b,c]));
 assert.equal(set.size,24162);
});
test("literary continuation and fictional diary disclaimer are kept together", () => {
 const literary=createSpeaker(()=>.04);
 const expected=CHAINS[0].lines;
 for (const line of expected) assert.equal(literary.next(),line);
 const odd=createSpeaker(()=>0);
 assert.equal(odd.next(),"きみの日記、よんだよ。");
 assert.equal(odd.next(),"……うそ。ここからは読めない。");
});
test("50000 deterministic utterances have no immediate duplicates", () => {
 let seed=1987;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const speaker=createSpeaker(random);
 let last="";
 for(let i=0;i<50000;i++){const next=speaker.next();assert.notEqual(next,last);assert.ok(next.length);last=next;}
});

const { WORDS, KIGO, POEM_LINES, mora, makePoem } = require("../cat.js");
test("vocabulary expansion has at least 3500 unique entries", () => {
 assert.ok(WORDS.length >= 3589);
 assert.equal(new Set(WORDS).size,WORDS.length);
 assert.ok(WORDS.includes("量子もつれ") && WORDS.includes("Peut-être."));
});
test("mora count treats small kana, sokuon, long vowel, and nasal correctly",()=>{
 for(const [s,n] of [["きょう",2],["しっぽ",3],["こーひー",4],["ほん",2],["しゅんこう",4],["ふゆのつき",5]])assert.equal(mora(s),n);
});
test("every line and seasonal term carries the expected reading",()=>{
 const sizes={neutral5:5,neutral7:7,end5:5,lower7a:7,lower7b:7,sen5:5,sen7:7,senEnd:5};
 for(const [name,lines] of Object.entries(POEM_LINES)) for(const line of lines) assert.equal(mora(line.reading),sizes[name]);
 for(const k of KIGO) assert.equal(k.mora,mora(k.reading));
 assert.equal(KIGO.length,294);
});
test("all 3 haiku forms in each season; senryu and tanka are metrical",()=>{
 let seed=502;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const forms=new Set();
 for(const kind of ["haiku","senryu","tanka"])for(let i=0;i<20000;i++){
   const poem=makePoem(kind,rng);
   assert.deepEqual(poem.readings.map(mora),kind==="tanka"?[5,7,5,7,7]:[5,7,5]);
   if(kind==="haiku"){
     const k=KIGO.find(k=>k.text===poem.kigo&&k.season===poem.season&&k.mora===({ya:4,bare:5,kana:3}[poem.form]));
     assert.ok(k);
     if(poem.form==="ya")assert.equal(poem.parts[0].text,k.text+"や");
     if(poem.form==="bare")assert.equal(poem.parts[0].text,k.text);
     if(poem.form==="kana")assert.equal(poem.parts[2].text,k.text+"かな");
     forms.add(poem.season+":"+poem.form);
   }
 }
 for(const season of ["春","夏","秋","冬","新年"])for(const form of ["ya","bare","kana"])assert.ok(forms.has(season+":"+form));
});
test("standalone vocabulary and poems are reachable",()=>{
 const word=createSpeaker(()=>.2).next();assert.ok(WORDS.includes(word));
 const poem=createSpeaker(()=>.4).next();assert.equal(poem.split("　").length,3);
});

test("expanded subject vocabularies are available",()=>{
 for(const word of ["ニホニウム","オガネソン","アンドロメダ座","やまねこ座","沖縄県","令和","利休鼠","篳篥","森羅万象","むにむに","朱鷺","紫水晶","茶碗蒸し"])assert.ok(WORDS.includes(word),word);
});

const { FISH, speechStyle, fishSize } = require("../cat.js");
test("fish entries have distinct kanji spellings and readings",()=>{
 assert.equal(FISH.length,257);
 assert.equal(new Set(FISH.map(f=>f.name)).size,FISH.length);
 for(const f of FISH){
   assert.match(f.name,/^\p{Script=Han}+$/u);
   assert.match(f.reading,/^[ぁ-ゖー]+$/u);
   assert.equal(speechStyle(f.name),"fish");
   assert.ok(!WORDS.includes(f.name));
 }
});
test("only an exact fish-name utterance uses the special voice",()=>{
 assert.equal(speechStyle("鰹"),"fish");
 for(const text of ["鰹。","鰹が好きだ。","かつお。","鯨","量子もつれ","猫ひとり"])assert.equal(speechStyle(text),"normal");
 assert.equal(fishSize("𩸽"),1);
 assert.equal(fishSize("柳葉魚"),3);
 const speaker=createSpeaker(()=>.19);
 assert.equal(speechStyle(speaker.next()),"fish");
});
test("every new subject group is reachable through ordinary vocabulary",()=>{
 for(const word of ["金木犀","山猫","瑠璃立羽","堤中納言物語","小野篁","白檀","夜光雲","ℵ₀"])assert.ok(WORDS.includes(word),word);
});

const {fishRecallText, FISH_COMMENTS}=require("../cat.js");
test("every fish is recalled exactly once at each delay from 1 to 10 taps",()=>{
 for(let i=0;i<FISH.length;i++) for(let delay=1;delay<=10;delay++){
  const seq=[.19,(i+.5)/FISH.length,(delay-.5)/10];
  const s=createSpeaker(()=>seq.shift()??.9);
  assert.equal(s.next(),FISH[i].name);
  for(let turn=1;turn<delay;turn++){
   const v=s.next();assert.equal(speechStyle(v),"normal");assert.ok(!v.startsWith("……さっきの魚は"));
  }
  const v=s.next();
  assert.equal(v,fishRecallText(FISH[i],delay,()=>.9));
  assert.equal(speechStyle(v),"normal");
 }
});
test("next tap is katakana reading only; later taps include a comment",()=>{
 const f={name:"鰆",reading:"さわら"};
 assert.equal(fishRecallText(f,1,()=>0),"サワラ。");
 assert.equal(fishRecallText(f,10,()=>0),"……さっきの魚はサワラ。食べたい。");
 assert.equal(new Set(FISH_COMMENTS).size,20);
});
test("fish deadline does not interrupt a literary sequence or get overwritten",()=>{
 const seq=[.19,0,.35,.04,0]; // first fish, recall on fourth subsequent tap; four-line waka won't fit
 const s=createSpeaker(()=>seq.shift()??.9);
 const fish=s.next();assert.equal(fish,FISH[0].name);
 for(let i=1;i<4;i++)assert.equal(speechStyle(s.next()),"normal");
 assert.ok(s.next().startsWith("……さっきの魚はアジ。"));
});

const {createMemory,MEMORY_KEY,MOOD_BAG,FOREIGN_WORDS,OLD_WORDS}=require("../cat.js");
function mockStorage(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};}
test("daily moods survive reload and balance every hundred active days",()=>{
 const storage=mockStorage();let now=new Date(2026,0,1,12).getTime();let seed=71;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 let moods=[];
 for(let i=0;i<200;i++){
  const m=createMemory({storage,clock:()=>now});const mood=m.mood(rng);
  assert.equal(createMemory({storage,clock:()=>now}).mood(()=>0),mood);
  assert.equal(m.mood(()=>0),mood);moods.push(mood);
  const d=new Date(now);d.setDate(d.getDate()+1);now=d.getTime();
 }
 for(let i=0;i<200;i+=100){const b=moods.slice(i,i+100);for(const mood of new Set(MOOD_BAG))assert.equal(b.filter(v=>v===mood).length,MOOD_BAG.filter(v=>v===mood).length);}
});
test("recollections rely on real recorded dates, taught words, and authored poems",()=>{
 const storage=mockStorage();let now=new Date(2026,7,1,12).getTime();const m=createMemory({storage,clock:()=>now});
 const poem="春風や　窓辺に座る　猫ひとり";
 m.record("Merci.",{kind:"word"});
 m.record("Bonjour.",{kind:"word"});
 m.record("フランス語で「ありがとう」。",{kind:"lesson",word:"Merci."});
 m.record(poem,{kind:"poem_created",poemKind:"haiku"});
 m.record("花の色は",{kind:"chain"});
 m.record("鰆",{kind:"fish_shout"});
 m.record("……さっきの魚はサワラ。食べたい。",{kind:"fish_recall",fishName:"鰆",comment:"食べたい。"});
 m.record("エントロピー",{kind:"word"});m.record("エントロピー",{kind:"word"});
 now=new Date(2026,7,15,12).getTime();
 const all=[];
 for(let i=0;i<20;i++){const copy=createMemory({storage:{getItem:()=>storage.getItem(MEMORY_KEY),setItem(){}},clock:()=>now});all.push(copy.reflect(()=>i/20));}
 assert.ok(all.some(x=>x.type==="visit"&&x.text.includes("2週間ぶり")));
 assert.ok(all.some(x=>x.type==="poem"&&x.follow[0].text===poem&&x.follow[0].meta.kind==="poem_replayed"));
 assert.ok(all.some(x=>x.type==="lesson"&&x.follow[0].text==="Merci."&&!x.text.includes("Bonjour")));
 assert.ok(all.some(x=>x.type==="fish"&&x.text.includes("8月1日")&&x.text.includes("鰆")));
 assert.ok(all.some(x=>x.type==="count"&&x.text.includes("2回")));
 assert.equal(createMemory({storage,clock:()=>now}).snapshot().totalTaps,9);
});
test("unexplained foreign words and quoted poems do not become lessons or authored work",()=>{
 let now=new Date(2026,7,1).getTime();const m=createMemory({clock:()=>now});m.record("Merci.",{kind:"word"});m.record("花の色は",{kind:"chain"});now=new Date(2026,8,1).getTime();
 for(let i=0;i<20;i++){const x=m.reflect(()=>i/20);assert.ok(!x||!["lesson","poem"].includes(x.type));}
});
test("mood modes speak appropriate words or silence and never forget fish recall",()=>{
 const mk=mood=>({mood:()=>mood,record(){},reflect:()=>null});
 for(const mood of ["foreign","old"]){
  let seed=13;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);const s=createSpeaker(rng,mk(mood));
  for(let i=0;i<100;i++)assert.ok((mood==="foreign"?FOREIGN_WORDS:OLD_WORDS).includes(s.next()));
 }
 assert.equal(createSpeaker(()=>0,mk("quiet")).next(),"");
 assert.equal(createSpeaker(()=>.1,mk("haiku")).next().split("　").length,3);
 const seq=[.1,0,.95];const s=createSpeaker(()=>seq.shift()??.9,mk("fish"));assert.equal(s.next(),FISH[0].name);
 for(let i=1;i<10;i++)assert.equal(speechStyle(s.next()),"normal");
 assert.ok(s.next().startsWith("……さっきの魚はアジ。"));
});
test("memory stays usable if storage is blocked and bounded logs are honest",()=>{
 const m=createMemory({storage:{getItem(){throw Error("blocked")},setItem(){throw Error("quota")}},clock:()=>1000,limit:2});
 m.record("a");m.record("");m.record("b");assert.equal(m.persistent,false);assert.equal(m.snapshot().events.length,2);assert.equal(m.snapshot().trimmed,true);assert.equal(m.snapshot().totalTaps,3);assert.equal(m.snapshot().totalSpoken,2);
});

test("notable poems and lessons outlast transcript eviction, and return date survives reload",()=>{
 const storage=mockStorage();let now=new Date(2026,7,1,12).getTime();
 let m=createMemory({storage,clock:()=>now,limit:2});
 const poem="春風や　窓辺に座る　猫ひとり";
 m.record(poem,{kind:"poem_created",poemKind:"haiku"});
 m.record("Merci.",{kind:"word"});m.record("フランス語で「ありがとう」。",{kind:"lesson",word:"Merci."});
 m.record("猫");m.record("眠い");
 now=new Date(2026,7,15,12).getTime();
 m=createMemory({storage,clock:()=>now,limit:2});m.record("戻った");
 m=createMemory({storage,clock:()=>now,limit:2});
 assert.equal(m.snapshot().archive.length,2);assert.equal(m.snapshot().events.length,2);
 const results=[];
 for(let i=0;i<20;i++)results.push(createMemory({storage:{getItem:()=>storage.getItem(MEMORY_KEY),setItem(){}},clock:()=>now,limit:2}).reflect(()=>i/20));
 assert.ok(results.some(x=>x.type==="visit"&&x.text.includes("2週間ぶり")));
 assert.ok(results.some(x=>x.type==="poem"&&x.follow[0].text===poem));
 assert.ok(results.some(x=>x.type==="lesson"&&x.follow[0].text==="Merci."));
});

const {MOOD_PROFILES, MOOD_MAP, moodUtterance, ADVICE, FACT_CHAINS}=require("../cat.js");
test("one hundred distinct moods in ten families are all reachable",()=>{
 assert.equal(MOOD_PROFILES.length,100);assert.equal(new Set(MOOD_PROFILES.map(p=>p.id)).size,100);
 assert.equal(new Set(MOOD_PROFILES.map(p=>p.family)).size,10);
 let seed=77;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(const p of MOOD_PROFILES){
  const s=createSpeaker(rng,{mood:()=>p.id,record(){},reflect:()=>null});
  for(let i=0;i<100;i++)assert.equal(typeof s.next(),"string",p.id);
 }
});
test("old ten-day bag migrates without erasing dated memories or today's mood",()=>{
 const storage=mockStorage();const now=new Date(2026,11,11,12).getTime();
 const m=createMemory({storage,clock:()=>now});m.record("昔の言葉");
 const snap=m.snapshot();delete snap.bagVersion;snap.bag=["normal","fish","normal"];
 snap.moods=[{day:Date.UTC(2026,11,11)/86400000,mood:"fish"}];
 storage.setItem(MEMORY_KEY,JSON.stringify(snap));
 const loaded=createMemory({storage,clock:()=>now});assert.equal(loaded.mood(()=>0),"fish");assert.equal(loaded.snapshot().events[0].text,"昔の言葉");
 assert.equal(loaded.snapshot().bag.length,0);
});
test("advice follow-up references an actual earlier advice, not guessed compliance",()=>{
 let now=new Date(2026,8,25,12).getTime();const m=createMemory({clock:()=>now});
 m.record("普通の台詞",{kind:"ordinary"});
 assert.equal(m.reflect(()=>0,"advice"),null);
 const a=ADVICE[0];m.record(a.text,{kind:"advice",adviceId:a.id});
 now=new Date(2026,11,11,12).getTime();
 const recall=m.reflect(()=>0,"advice");assert.ok(recall.text.includes("9月25日"));assert.ok(recall.text.includes(a.action));
 assert.ok(recall.text.endsWith("どうだった？"));
});
test("fortune and personality are speculative, Buddhist and psychology statements continue coherently",()=>{
 assert.ok(moodUtterance("lucky_color",()=>0).next.startsWith("今日は"));
 assert.ok(moodUtterance("personality",()=>0).follow[0].text.includes("想像"));
 assert.equal(moodUtterance("buddhist",()=>0).next,"色即是空。");
 assert.equal(moodUtterance("psychology",()=>0).next,"単純接触効果。");
 assert.ok(FACT_CHAINS[0][2].includes("必ず"));
});

const {TEACHING_MOODS, FORGET_CHANCE, forgetTeaching}=require("../cat.js");
test("fortune has no cat-branded disclaimers and can announce a reading",()=>{
 for(const id of ["fortune","lucky_color","lucky_item","lucky_place","lucky_word","superstition"])for(let i=0;i<100;i++){
  const p=moodUtterance(id,()=>i/100);
  assert.ok(![p.next,...p.follow.map(e=>e.text)].join("").includes("猫占い"));
 }
 assert.equal(moodUtterance("fortune",()=>0).next,"占いをします。");
});
test("teaching collection uses complete sayings and requested phrasing",()=>{
 const lines=MOOD_PROFILES.filter(p=>TEACHING_MOODS.includes(p.id)).flatMap(p=>p.lines);
 assert.equal(lines.length,1092);
 assert.equal(new Set(lines).size,1092);
 assert.ok(lines.includes("置かれた場所で咲きなさい。"));
 assert.ok(lines.includes("人はね、してもらったことは忘れてしまって、自分がしてあげたことは覚えているんだよ。"));
 assert.equal(FORGET_CHANCE,.07);
 assert.ok(forgetTeaching(lines.find(v=>v.startsWith("人はね")),()=>0).endsWith("……あれ、なんだっけ。"));
});
test("forgotten teachings return in 2 to 10 taps without overlapping",()=>{
 let seed=17;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const events=[];const s=createSpeaker(rng,{mood:()=>"lecture",reflect:()=>null,record:(text,meta)=>events.push({text,meta})});
 const full=new Set(MOOD_PROFILES.filter(p=>TEACHING_MOODS.includes(p.id)).flatMap(p=>p.lines));
 let pending=null,completed=0;
 for(let i=0;i<20000;i++){s.next();const e=events.at(-1);
 if(e.meta.kind==="teaching_fragment"){assert.equal(pending,null);pending=i;}
 if(e.meta.kind==="teaching_recalled"){assert.ok(pending!==null&&i-pending>=2&&i-pending<=10);assert.ok(full.has(e.text.replace(/^……思い出した。/,"")));pending=null;completed++;}
 if(pending!==null)assert.ok(i-pending<10);
 }
 assert.ok(completed>100);
});

const {WORLD_PROVERBS,worldProverbUtterance,proverbRecallText}=require("../cat.js");
test("teaching corpus exceeds 1000 distinct entries without counting translation variants",()=>{
 const japanese=MOOD_PROFILES.filter(p=>TEACHING_MOODS.includes(p.id)).flatMap(p=>p.lines);
 assert.equal(new Set(japanese).size,1092);
 assert.equal(WORLD_PROVERBS.length,103);
 assert.equal(new Set(WORLD_PROVERBS.map(p=>p.id)).size,103);
 assert.equal(new Set(WORLD_PROVERBS.map(p=>p.original)).size,103);
 assert.equal(new Set(WORLD_PROVERBS.map(p=>p.lang)).size,18);
 assert.equal(japanese.length+WORLD_PROVERBS.length,1195);
 for(const text of ["一日一善。","忠恕。","掃除って絶対後悔しない活動だよね。","すぐ役に立つものは、すぐ役に立たなくなる。"])assert.ok(japanese.includes(text));
});
test("every international proverb has two reachable speech forms with correct metadata",()=>{
 for(let i=0;i<WORLD_PROVERBS.length;i++){
  const p=WORLD_PROVERBS[i];
  assert.ok(p.original&&p.translation&&p.region&&p.language);
  let seq=[(i+.5)/WORLD_PROVERBS.length,0];
  const raw=worldProverbUtterance(()=>seq.shift());
  assert.equal(raw.next,p.original);assert.equal(raw.meta.kind,"world_proverb_original");assert.equal(raw.meta.proverbId,p.id);
  seq=[(i+.5)/WORLD_PROVERBS.length,.99];
  const explained=worldProverbUtterance(()=>seq.shift());
  assert.ok(explained.next.includes(p.translation.replace(/。$/,"")));assert.equal(explained.meta.kind,"world_proverb_explained");
 }
});
test("international proverbs recall only genuinely spoken originals, survive reload and use actual dates",()=>{
 const storage=mockStorage();let now=new Date(2026,8,25,12).getTime();
 let m=createMemory({storage,clock:()=>now,limit:2});
 const p=WORLD_PROVERBS[0];
 m.record("普通の台詞",{kind:"ordinary"});
 m.record(p.translation,{kind:"world_proverb_explained",proverbId:p.id});
 assert.equal(m.reflect(()=>0,"world_proverb"),null);
 m.record(p.original,{kind:"world_proverb_original",proverbId:p.id});
 assert.equal(m.reflect(()=>0,"world_proverb"),null);
 m.record("眠い。");m.record("ふむ。");
 m=createMemory({storage,clock:()=>now,limit:2});
 const same=m.reflect(()=>0,"world_proverb");assert.ok(same.text.startsWith("さっき"));assert.ok(same.text.includes(p.original));
 now=new Date(2026,9,1,12).getTime();
 m=createMemory({storage,clock:()=>now,limit:2});
 const later=m.reflect(()=>0,"world_proverb");assert.ok(later.text.startsWith("先週"));assert.ok(later.text.includes("インド"));assert.ok(later.text.includes(p.translation.replace(/。$/,"")));
 m.record(later.text,later.meta);
 m=createMemory({storage,clock:()=>now,limit:2});
 assert.equal(m.reflect(()=>0,"world_proverb"),null);
});
test("calendar labels reflect dates and retain recorded wording",()=>{
 const p=WORLD_PROVERBS[0];const at=new Date(2026,8,25,12).getTime();
 assert.ok(proverbRecallText(p,at,new Date(2026,8,25,16).getTime()).startsWith("今日"));
 assert.ok(proverbRecallText(p,at,new Date(2026,8,26,12).getTime()).startsWith("昨日"));
 assert.ok(proverbRecallText(p,at,new Date(2026,9,1,12).getTime()).startsWith("先週"));
 assert.ok(proverbRecallText(p,at,new Date(2026,11,11,12).getTime()).startsWith("9月25日に"));
 assert.ok(proverbRecallText(p,at,at+3000,"実際の発言").includes("「実際の発言」"));
});

const {SPEECH_RECENT_LIMIT,speechKey}=require("../cat.js");
test("all 100 daily moods avoid accidental repetition in the previous 40 spoken lines",()=>{
 let total=0,repeated=0;
 for(const mood of MOOD_PROFILES){
  let seed=101;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const s=createSpeaker(rng,{mood:()=>mood.id,reflect:()=>null,record(){}});
  const recent=[];
  for(let i=0;i<200;i++){
   const v=s.next();if(!v)continue;
   const key=speechKey(v);total++;if(recent.includes(key))repeated++;
   recent.push(key);if(recent.length>SPEECH_RECENT_LIMIT)recent.shift();
  }
 }
 assert.ok(total>19000);assert.equal(repeated,0);
});
test("recent foreign speech remains fresh after reloading memory",()=>{
 const storage=mockStorage();const now=new Date(2026,11,11,12).getTime();
 let m=createMemory({storage,clock:()=>now});const snap=m.snapshot();
 snap.moods=[{day:Date.UTC(2026,11,11)/86400000,mood:"foreign"}];
 storage.setItem(MEMORY_KEY,JSON.stringify(snap));
 m=createMemory({storage,clock:()=>now});const first=createSpeaker(()=>0,m);
 const spoken=Array.from({length:40},()=>first.next());
 assert.equal(new Set(spoken.map(speechKey)).size,40);
 const restored=createMemory({storage,clock:()=>now});
 const next=createSpeaker(()=>0,restored).next();
 assert.ok(FOREIGN_WORDS.includes(next));assert.ok(!spoken.map(speechKey).includes(speechKey(next)));
});
test("recent keys normalize simple terminal punctuation but retain meaningful symbols",()=>{
 assert.equal(speechKey("忠恕。"),speechKey("忠恕"));
 assert.equal(speechKey("Hello!"),speechKey("Hello"));
 assert.equal(speechKey("……"),"......");
});

const {FREQUENCY_LIMIT,VARIETY_TEMPLATES,composeVariety,frequencyWeight,weightedFreshPick,calendarUtterance}=require("../cat.js");
test("speech counts survive transcript eviction, reload, and legacy data migration",()=>{
 const storage=mockStorage();let now=new Date(2026,11,11,12).getTime();
 let m=createMemory({storage,clock:()=>now,limit:2});
 m.record("忠恕。");m.record("忠恕");m.record("眠い。");m.record("ふむ。");
 assert.equal(m.speechFrequency("忠恕"),2);
 m=createMemory({storage,clock:()=>now,limit:2});assert.equal(m.speechFrequency("忠恕。"),2);assert.equal(m.speechFrequency("未知"),0);
 const legacy=m.snapshot();delete legacy.frequency;storage.setItem(MEMORY_KEY,JSON.stringify(legacy));
 m=createMemory({storage,clock:()=>now,limit:2});assert.equal(m.speechFrequency("眠い。"),1);
});
test("rare speech is preferred but frequent favorites remain eligible",()=>{
 let seed=77;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 let rare=0,old=0;for(let i=0;i<10000;i++){const v=weightedFreshPick(["rare","old"],s=>s==="old"?25:0,rng);if(v==="rare")rare++;else old++;}
 assert.ok(rare>6500);assert.ok(old>0);assert.ok(frequencyWeight(25)<frequencyWeight(0));
});
test("new templates produce 1391 distinct complete sentences and vocabulary is expanded",()=>{
 const set=new Set();
 for(const [id,slots] of Object.entries(VARIETY_TEMPLATES))for(let i=0;i<slots[0].length;i++)for(let k=0;k<slots[1].length;k++)for(let l=0;l<slots[2].length;l++){
  const seq=[(i+.5)/slots[0].length,(k+.5)/slots[1].length,(l+.5)/slots[2].length];const text=composeVariety(id,()=>seq.shift());assert.ok(text.endsWith("。"));set.add(text);
 }
 assert.equal(set.size,1391);assert.equal(WORDS.length,5509);
 for(const word of ["水琴窟","黄泉比良坂","四諦","八甲田山"])assert.ok(WORDS.includes(word));
});
test("calendar remarks follow the actual local date and hour",()=>{
 const at=new Date(2026,11,11,8,0).getTime();
 assert.equal(calendarUtterance(at,()=>0),"今日は金曜日。");
 assert.equal(calendarUtterance(at,()=>.2),"もう12月11日だね。");
 assert.equal(calendarUtterance(at,()=>.55),"今は朝だね。");
});
test("live memory remains productive after thousands of draws and reloads",()=>{
 const storage=mockStorage(),now=new Date(2026,11,11,12).getTime();let seed=51;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 let m=createMemory({storage,clock:()=>now,limit:100});const snap=m.snapshot();snap.moods=[{day:Date.UTC(2026,11,11)/86400000,mood:"normal"}];storage.setItem(MEMORY_KEY,JSON.stringify(snap));
 const distinct=new Set();for(let round=0;round<3;round++){
  m=createMemory({storage,clock:()=>now,limit:100});const s=createSpeaker(rng,m);
  for(let i=0;i<1000;i++){const line=s.next();assert.ok(typeof line==="string"&&line.length>0);distinct.add(line);}
 }
 assert.ok(distinct.size>1400);assert.equal(m.snapshot().totalTaps,3000);assert.ok(m.snapshot().frequency.length<=FREQUENCY_LIMIT);
});

const {VERIFIED_KNOWLEDGE,EXTRA_MOOD_CHAINS}=require("../cat.js");
test("expanded mood pools have at least fifteen distinct lines in 43 previously small moods",()=>{
 const small=MOOD_PROFILES.filter(p=>p.lines.length===15);
 assert.equal(small.length,43);
 for(const p of small)assert.equal(new Set(p.lines).size,15);
});
test("all new psychology and Buddhist chains have a source and reachability",()=>{
 assert.equal(VERIFIED_KNOWLEDGE.length,11);
 assert.equal(new Set(VERIFIED_KNOWLEDGE.map(k=>k.id)).size,11);
 for(const mood of ["psychology","buddhist"]){
  const entries=VERIFIED_KNOWLEDGE.filter(k=>k.mood===mood);
  for(let i=0;i<entries.length;i++){
   const k=entries[i];assert.ok(k.source.startsWith("https://"));
   const p=moodUtterance(mood,()=>(i+1.5)/(entries.length+1));
   assert.deepEqual([p.next,...p.follow.map(e=>e.text)],k.lines);
  }
 }
});
test("new riddle and contradiction chains are reachable",()=>{
 for(const id of ["riddle","contradict"]){
  assert.equal(EXTRA_MOOD_CHAINS[id].length,8);
  for(let i=0;i<8;i++){
   const p=moodUtterance(id,()=>(i+3.5)/11);
   assert.deepEqual([p.next,...p.follow.map(e=>e.text)],EXTRA_MOOD_CHAINS[id][i]);
  }
 }
});
test("fixed mood selector chooses from the actual mood pool",()=>{
 const profile=MOOD_MAP.get("bureaucrat");
 const p=moodUtterance("bureaucrat",()=>0,null,list=>list.at(-1));
 assert.equal(p.next,profile.lines.at(-1));
});

const {createSpeechPresenter}=require("../cat.js");
test("speech presenter pops the new line, fades one old layer, and cleans up silence",()=>{
 const jobs=new Map();let nextId=0;const stack={children:[],appendChild(n){this.children.push(n);n.parentNode=this;}};
 function element(text=""){const classes=new Set();const attrs=new Map([["id","speech"],["role","status"],["aria-live","polite"],["aria-atomic","true"]]);return {textContent:text,dataset:{},style:{setProperty(){}},offsetWidth:10,classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c)},removeAttribute:k=>attrs.delete(k),setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k),cloneNode(){const e=element(this.textContent);e.dataset={...this.dataset};return e;},remove(){this.parentNode.children=this.parentNode.children.filter(x=>x!==this);}};}
 const speech=element();const p=createSpeechPresenter(speech,stack,{schedule:(f,ms)=>{const id=++nextId;jobs.set(id,{f,ms});return id;},cancel:id=>jobs.delete(id)});
 p.show("眠い。");assert.equal(speech.textContent,"眠い。");assert.ok(speech.classList.contains("is-pop"));assert.equal(stack.children.length,0);
 p.show("鰆");assert.equal(speech.dataset.voice,"fish");assert.equal(stack.children.length,1);assert.equal(stack.children[0].textContent,"眠い。");assert.equal(stack.children[0].getAttribute("aria-hidden"),"true");assert.equal(stack.children[0].getAttribute("id"),undefined);
 for(let i=0;i<100;i++){p.show("台詞"+i);assert.equal(stack.children.length,1);}
 const fade=[...jobs.values()].find(j=>j.ms===170);fade.f();assert.equal(stack.children.length,0);
 p.show("");assert.equal(speech.textContent,"");assert.equal(speech.dataset.voice,"normal");assert.ok(!speech.classList.contains("is-pop"));
 const fade2=[...jobs.values()].filter(j=>j.ms===170).at(-1);fade2.f();assert.equal(stack.children.length,0);
});

const {CAT_MURMURS,GESTURE_LINES,createTouchTracker}=require("../cat.js");
test("touch tracker distinguishes hold, repeated belly taps, rapid taps and keyboard activation",()=>{
 let now=1000;const tracker=createTouchTracker({clock:()=>now});
 const press=(x,y,duration=0,delay=500)=>{now+=delay;return tracker.classify({x,y,duration});};
 assert.equal(press(.5,.2),"head");assert.equal(press(.85,.7),"tail");assert.equal(press(.5,.65,1000),"long");
 now+=3000;for(let i=0;i<3;i++)assert.equal(press(.5,.65),"tap");assert.equal(press(.5,.65),"belly");
 now+=3000;for(let i=0;i<6;i++)assert.equal(press(.2,.45,0,100),"tap");assert.equal(press(.2,.45,0,100),"rapid");
 now+=3000;assert.equal(tracker.classify(),"tap");
});
test("ordinary cat murmurs are plentiful and avoid recent repetitions",()=>{
 assert.equal(CAT_MURMURS.length,165);assert.equal(new Set(CAT_MURMURS).size,165);
 const s=createSpeaker(()=>0,{mood:()=>"normal",record(){},reflect:()=>null});
 const heard=[];for(let i=0;i<100;i++){const v=s.next();assert.ok(CAT_MURMURS.includes(v));assert.ok(!heard.slice(-14).includes(v));heard.push(v);}
});
test("gesture speech respects dedicated moods and records an actual gesture",()=>{
 const events=[];const mk=mood=>({mood:()=>mood,reflect:()=>null,record:(text,meta)=>events.push({text,meta})});
 const s=createSpeaker(()=>0,mk("normal"));assert.ok(GESTURE_LINES.long.includes(s.next("long")));assert.equal(events.at(-1).meta.gesture,"long");
 assert.equal(createSpeaker(()=>0,mk("quiet")).next("long"),"");
 assert.ok(FOREIGN_WORDS.includes(createSpeaker(()=>0,mk("foreign")).next("belly")));
});
test("first meeting recollection uses the recorded date, not an invented date",()=>{
 let now=new Date(2026,8,25,12).getTime();const m=createMemory({clock:()=>now});
 for(let i=0;i<20;i++)m.record("眠い。");
 now=new Date(2026,11,11,12).getTime();const r=m.reflect(()=>0,"first");assert.equal(r.text,"初めて会ったのは9月25日だったね。");
});

const {ANECDOTES,anecdoteUtterance}=require("../cat.js");
test("historical and legendary corpus has stable distinct IDs and exact approved line",()=>{
 assert.equal(ANECDOTES.length,121);assert.equal(new Set(ANECDOTES.map(a=>a.id)).size,ANECDOTES.length);assert.equal(new Set(ANECDOTES.map(a=>a.text)).size,ANECDOTES.length);
 assert.ok(ANECDOTES.some(a=>a.text==="秦の始皇帝は不老長寿の仙薬だといって水銀を服用していたとか。おそろしい……"&&a.kind==="推測"));
 for(let i=0;i<ANECDOTES.length;i++){const a=ANECDOTES[i],p=anecdoteUtterance(()=>(i+.5)/ANECDOTES.length);assert.ok(a.source&&a.continuation&&a.review);assert.equal(p.next,a.text);assert.equal(p.meta.anecdoteId,a.id);}
});
test("anecdote continuations require an actual recorded first line and survive reload",()=>{
 const storage=mockStorage();let now=new Date(2026,8,25,12).getTime();let m=createMemory({storage,clock:()=>now,limit:2});
 assert.equal(m.reflect(()=>0,"anecdote"),null);const p=anecdoteUtterance(()=>0);m.record(p.next,p.meta);
 assert.equal(m.reflect(()=>0,"anecdote"),null);
 for(let i=0;i<4;i++)m.record("にゃ。");
 now=new Date(2026,9,1,12).getTime();m=createMemory({storage,clock:()=>now,limit:2});
 const r=m.reflect(()=>0,"anecdote");assert.ok(r.text.startsWith("そういえば、始皇帝の仙薬の話。"));assert.equal(r.meta.anecdoteId,ANECDOTES[0].id);m.record(r.text,r.meta);
 m=createMemory({storage,clock:()=>now,limit:2});assert.equal(m.reflect(()=>0,"anecdote"),null);
});
test("mixed moods can produce anecdotes and poetry without waiting for their dedicated day",()=>{
 for(const mood of ["normal","sleepy","lecture","math","history"]){let seed=325;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);const counts={anecdote:0,poem:0};const s=createSpeaker(random,{mood:()=>mood,reflect:()=>null,record:(text,meta)=>{if(meta.kind==="anecdote")counts.anecdote++;if(meta.kind==="poem_created"||meta.kind==="waka_quote")counts.poem++;}});for(let i=0;i<2000;i++)s.next();assert.ok(counts.anecdote>10,mood+" anecdote");assert.ok(counts.poem>10,mood+" poetry");}
});

const {createRestController,REST_KEY,REST_LINES}=require("../cat.js");
test("rapid taps warn then start rest; gentle spaced taps do not",()=>{
 let now=1000000;let r=createRestController({clock:()=>now,random:()=>0});
 for(let i=0;i<6;i++){now+=200;assert.equal(r.touch().normal,true);}
 now+=200;assert.equal(r.touch().kind,"rest_warning");
 for(let i=0;i<4;i++){now+=200;r.touch();}
 now+=200;const start=r.touch();assert.equal(start.kind,"rest_start");assert.equal(start.text,"やめてやめて。しばらく放っておいて。");assert.equal(start.resting,true);
 r=createRestController({clock:()=>now,random:()=>0});for(let i=0;i<100;i++){now+=12000;assert.equal(r.touch().normal,true);}
});
test("rest survives reload and reports elapsed and remaining minutes accurately",()=>{
 const storage=mockStorage();let now=1000000;let r=createRestController({storage,clock:()=>now,random:()=>.93});
 for(let i=0;i<24&&!r.status().resting;i++){now+=200;r.touch();}
 const before=r.snapshot();assert.ok(before.until>now);
 now+=30000;r=createRestController({storage,clock:()=>now,random:()=>0});assert.equal(r.status().resting,true);
 const n=r.touch();assert.equal(n.kind,"rest_notice");assert.ok(n.text.includes("まだ30秒しかたってない"));assert.ok(n.text.includes("あと"+Math.ceil((before.until-now)/60000)+"分"));
 assert.equal(r.touch().kind,"rest_silence");
 now=before.until+1;r=createRestController({storage,clock:()=>now,random:()=>0});assert.equal(r.status().resting,false);assert.equal(r.touch().kind,"rest_wake");assert.equal(r.touch().normal,true);
});
test("rest can dream, rarely speak normally or spontaneously recover after a pause",()=>{
 const storage=mockStorage();let now=1000000,roll=0;
 const r=createRestController({storage,clock:()=>now,random:()=>roll});for(let i=0;i<13;i++){now+=200;r.touch();}
 roll=.85;assert.equal(r.touch().kind,"rest_dream");roll=.96;assert.equal(r.touch().normal,true);roll=.50;assert.equal(r.touch().text,"……。");roll=.70;assert.equal(r.touch().kind,"rest_annoyed");
 roll=.999;now+=14000;assert.equal(r.touch().kind,"rest_wake");assert.equal(r.status().resting,false);
});
test("persistent rest cannot be extended indefinitely by repeated tapping",()=>{
 const storage=mockStorage();let now=1000000;const r=createRestController({storage,clock:()=>now,random:()=>0});for(let i=0;i<13;i++){now+=200;r.touch();}
 const until=r.snapshot().until;for(let i=0;i<200&&now+100<until;i++){now+=100;r.touch();assert.equal(r.snapshot().until,until);}
 now=until+1;assert.equal(r.status().resting,false);
});
test("rest interjections record real words without consuming an ordinary speech turn",()=>{
 const events=[];const s=createSpeaker(()=>0,{mood:()=>"normal",reflect:()=>null,record:(text,meta)=>events.push({text,meta})});
 assert.equal(s.interject("むにゃ……。",{kind:"rest_dream"}),"むにゃ……。");assert.equal(events.at(-1).meta.kind,"rest_dream");assert.ok(typeof s.next()==="string");
});

const {OBJECTS,createEnvironment}=require("../environment.js");
test("world events have eight unique objects and a normalized distribution",()=>{
 assert.equal(OBJECTS.length,8);assert.equal(new Set(OBJECTS.map(v=>v.id)).size,8);assert.equal(OBJECTS.reduce((n,v)=>n+v.weight,0),100);
 for(const v of OBJECTS)assert.ok(v.appear.length&&v.touch.length&&v.dream.length&&v.duration>0);
});
test("empty space can spawn a mouse; only one object may exist; expired events clear",()=>{
 let now=1000;const e=createEnvironment({clock:()=>now,random:()=>0});const a=e.spawn();assert.equal(a.event.kind,"mouse");assert.equal(a.speech,"……ねずみ。");
 assert.equal(e.spawn(),null);now=a.event.until+1;assert.equal(e.current(),null);assert.equal(e.spawn(),null);now+=50000;assert.ok(e.spawn());
});
test("object interaction is single-use and does not bypass cooldown",()=>{
 let now=1000;const e=createEnvironment({clock:()=>now,random:()=>0});const a=e.spawn();
 assert.equal(e.interact(a.event.id+1),null);assert.equal(e.interact(a.event.id).phase,"depart");assert.equal(e.interact(a.event.id),null);assert.equal(e.spawn(),null);
});
test("resting world can whisper but never changes rest state",()=>{
 let now=1000;const e=createEnvironment({clock:()=>now,random:()=>0});const r=createRestController({clock:()=>now,random:()=>0});for(let i=0;i<13;i++){now+=200;r.touch();}
 const until=r.status().until;const a=e.spawn({resting:true});assert.equal(a.speech,"……ねずみ……。");assert.equal(r.status().until,until);
 assert.ok(e.interact(a.event.id,{resting:true}));assert.equal(r.status().until,until);
});
test("idle and resting event rates are lower and attempts are throttled",()=>{
 let now=1000,roll=.10;const e=createEnvironment({clock:()=>now,random:()=>roll});
 assert.equal(e.spawn({idle:true}),null);now+=2000;assert.equal(e.spawn({resting:true}),null);assert.equal(e.spawn(),null);now+=2000;assert.ok(e.spawn());
});

const POSE_M6=require("../pose.js");
test("rear tail hit area mirrors the front",()=>{
 assert.equal(POSE_M6.touchX(.125,true),.875);
 assert.equal(POSE_M6.touchX(.125,false),.125);
 assert.equal(POSE_M6.touchX(null,true),null);
 assert.equal(require("../cat.js").createTouchTracker().classify({x:POSE_M6.touchX(.1,true),y:.8}),"tail");
});
test("rest motion is restrained",()=>{
 assert.equal(POSE_M6.chooseMotion({resting:true,reaction:"rest_start"},()=>.999),"flick");
 assert.equal(POSE_M6.chooseMotion({resting:true,trigger:"idle"},()=>.024),"twitch");
 assert.equal(POSE_M6.chooseMotion({resting:true,trigger:"idle"},()=>.026),null);
 assert.equal(POSE_M6.chooseMotion({resting:true,trigger:"environment",kind:"mouse"},()=>.1),null);
});
test("environment and mood select distinct local motions",()=>{
 assert.equal(POSE_M6.chooseMotion({trigger:"environment",kind:"mouse"},()=>.2),"curious");
 assert.equal(POSE_M6.chooseMotion({trigger:"environment",kind:"mouse"},()=>.5),null);
 assert.equal(POSE_M6.chooseMotion({mood:"grumpy",trigger:"idle"},()=>0),"flick");
 assert.equal(POSE_M6.chooseMotion({gesture:"tail"},()=>0),"soft");
});
test("every motion starts and ends at the exact neutral pose",()=>{
 for(const name of Object.keys(POSE_M6.MOTIONS)){
  assert.equal(POSE_M6.motionAt(name,0),0);assert.equal(POSE_M6.motionAt(name,1),0);
  for(let n=0;n<=100;n++)assert.ok(Math.abs(POSE_M6.motionAt(name,n/100))<=11);
 }
});
test("tail region has fixed edges and mirrored displacement",()=>{
 for(let y=245;y<=385;y++){
  const f=POSE_M6.tailBand(y,11),r=POSE_M6.tailBand(y,11,true);
  assert.equal(f.start,440-r.end);assert.equal(f.end,440-r.start);
  assert.equal(f.pivot,440-r.pivot);assert.equal(f.shift+r.shift,0);
  assert.ok(f.pivot+f.shift>f.start&&f.pivot+f.shift<f.end);
 }
 assert.equal(POSE_M6.tailBand(245,11).shift,0);assert.equal(POSE_M6.tailBand(385,11).shift,0);
});
test("zero offset draws only the unchanged raster",()=>{
 const calls=[],image={};POSE_M6.drawFrame({drawImage:(...v)=>calls.push(v)},image,0,false);
 assert.deepEqual(calls,[[image,0,0,440,440]]);
});
test("animated strips remain in tail region on both orientations",()=>{
 for(const rear of [false,true]){
  const calls=[];POSE_M6.drawFrame({drawImage:(...v)=>calls.push(v)},{},11,rear);
  assert.ok(calls.length>1);
  for(const [image,sx,sy,sw,sh,dx,dy,dw,dh] of calls.slice(1)){
   const b=POSE_M6.tailBand(sy+1,11,rear);
   assert.ok(sx>=b.start&&sx+sw<=b.end&&dx>=b.start&&dx+dw<=b.end);
   assert.ok(sy>=245&&sy+sh<=385&&dy===sy&&dh===sh&&dw>0);
  }
 }
});

const LAB_M6=require("../evaluation/motion-lab/motion-core.js");
test("experimental rig is exactly neutral at clip endpoints",()=>{
 for(const rear of [false,true])for(const n of Object.keys(LAB_M6.CLIPS)){
  const g=LAB_M6.grid(rear);for(const p of [0,1])assert.deepEqual(LAB_M6.sample(g,n,p,rear),g.vertices);
 }
});
test("experimental rig fixes head, ears, torso and boundary outside tail region",()=>{
 for(const rear of [false,true]){
  const g=LAB_M6.grid(rear);
  for(const n of Object.keys(LAB_M6.CLIPS))for(let k=1;k<20;k++){
   const v=LAB_M6.sample(g,n,k/20,rear);
   for(let i=0;i<v.length;i+=2){const x=g.vertices[i],y=g.vertices[i+1];if(!LAB_M6.weight(rear?440-x:x,y)){assert.equal(v[i],x);assert.equal(v[i+1],y);}}
  }
 }
});
test("experimental rig does not invert triangles over sampled clips",()=>{
 let min=Infinity;
 for(const rear of [false,true])for(const n of Object.keys(LAB_M6.CLIPS)){
  const g=LAB_M6.grid(rear);
  for(let k=0;k<=100;k++){const v=LAB_M6.sample(g,n,k/100,rear);assert.ok(v.every(Number.isFinite));min=Math.min(min,LAB_M6.minAreaRatio(g,v));}
 }
 assert.ok(min>.1,"minimum area ratio "+min);
 console.log("motion-lab minimum triangle area ratio:",min.toFixed(4));
});
test("experimental rig mirrors the same geometry across the canvas",()=>{
 const front=LAB_M6.grid(),rear=LAB_M6.grid(true),fv=LAB_M6.sample(front,"soft",.37),rv=LAB_M6.sample(rear,"soft",.37,true);
 const cols=15;
 for(let i=0;i<fv.length/2;i++){const j=Math.floor(i/cols)*cols+cols-1-i%cols;assert.ok(Math.abs(fv[i*2]+rv[j*2]-440)<.0001);assert.ok(Math.abs(fv[i*2+1]-rv[j*2+1])<.0001);}
});
test("experimental joint response has a delayed tip and no continuous idle loop",()=>{
 assert.notEqual(LAB_M6.angleAt("soft",.04,0),0);assert.equal(LAB_M6.angleAt("soft",.04,4),0);
 assert.equal(LAB_M6.angleAt("soft",1,4),0);
});

const BODY_M6=require("../body-motion.js");
test("body motion keeps rest start and direct tail reactions independent",()=>{
 assert.equal(BODY_M6.choosePart({reaction:"rest_start",resting:true},()=>0),null);
 assert.equal(BODY_M6.choosePart({gesture:"tail"},()=>0),null);
 assert.equal(BODY_M6.choosePart({trigger:"idle",resting:true},()=>0),"breath");
 assert.equal(BODY_M6.choosePart({trigger:"environment",kind:"mouse",side:"right"},()=>0),"ear-right");
 assert.equal(BODY_M6.choosePart({gesture:"head"},()=>0),"ear-left");
});
test("finite part clips return to exact original and stay in bounded local bands",()=>{
 for(const name of Object.keys(BODY_M6.PARTS)){
  assert.equal(BODY_M6.partAt(name,0),0);assert.equal(BODY_M6.partAt(name,1),0);
  for(const rear of [false,true])for(const b of BODY_M6.bands(name,rear)){
   assert.ok(b.left>=0&&b.right<=440&&b.top>=0&&b.bottom<=440&&b.left<b.pivot&&b.pivot<b.right);
   if(name.startsWith("ear"))assert.ok(b.bottom<=145);else assert.ok(b.top>=258&&b.bottom<=395);
  }
 }
});
test("part neutral frame draws only source raster",()=>{
 const calls=[],ctx={drawImage:(...a)=>calls.push(a)},img={};BODY_M6.drawPart(ctx,img,"breath",0);assert.deepEqual(calls,[[img,0,0,440,440]]);
});

const DIRECTOR_M6=require("../motion-director.js");
test("notice sequence follows screen side and does not run during rest or departure",()=>{
 const input={kind:"mouse",side:"right",phase:"appear"};
 const plan=DIRECTOR_M6.plan(input,()=>0);
 assert.deepEqual(plan.steps.map(x=>x.clip),["ear-right","curious"]);
 assert.equal(DIRECTOR_M6.plan({...input,resting:true},()=>0),null);
 assert.equal(DIRECTOR_M6.plan({...input,phase:"depart"},()=>0),null);
 assert.equal(DIRECTOR_M6.plan(input,()=>.99),null);
});
function directorFixture(){
 let allowed=true,finish,queued,stopped=0;const calls=[];
 const d=DIRECTOR_M6.create({play:(name,opts)=>{calls.push([name,opts.continuation]);finish=opts.onFinish;return name;},stop:()=>{stopped++;},allowed:()=>allowed,schedule:fn=>{queued=fn;return 1;},unschedule:()=>{queued=null;},random:()=>0});
 return {d,calls,finish:(ok=true)=>finish(ok),advance:()=>{const f=queued;queued=null;f?.();},block:()=>allowed=false,stops:()=>stopped};
}
test("director chains finite clips after completion and rejects overlapping sequences",()=>{
 const t=directorFixture(),i={kind:"mouse",phase:"appear",side:"left"};
 assert.equal(t.d.start(i),"notice-mouse");assert.equal(t.d.start(i),null);
 t.finish();t.advance();assert.deepEqual(t.calls,[["ear-left",false],["curious",true]]);t.finish();assert.equal(t.d.active,false);
});
test("director cancels on touch and never runs a stale second clip",()=>{
 const t=directorFixture();t.d.start({kind:"mouse",phase:"appear"});t.finish();t.d.cancel();t.advance();
 assert.equal(t.calls.length,1);assert.equal(t.stops(),1);assert.equal(t.d.active,false);
});
test("director checks target validity before continuation and clears failed clips",()=>{
 const t=directorFixture(),i={kind:"mouse",phase:"appear"};t.d.start(i);t.finish();t.block();t.advance();assert.equal(t.calls.length,1);assert.equal(t.d.active,false);
 const u=directorFixture();u.d.start(i);u.finish(false);u.advance();assert.equal(u.calls.length,1);assert.equal(u.d.active,false);
});

test("M7 vocabulary additions are genuinely distinct and usable",()=>{
 assert.equal(new Set(WORDS.slice(4204).map(x=>x.normalize("NFKC"))).size,WORDS.length-4204);
 assert.equal(WORDS.length,5509);assert.equal(new Set(WORDS).size,WORDS.length);
 for(const w of ["竪樋","軒樋","縁台","踏み石","飛び石","霧除け"])assert.ok(WORDS.includes(w));
});
test("M7 new tales have distinct IDs, original Japanese wording and a source link",()=>{
 const newer=ANECDOTES.slice(60);assert.equal(newer.length,61);
 for(const a of newer){assert.ok(["寓話","古典説話"].includes(a.kind));assert.match(a.url,/^https:\/\//);assert.ok(a.continuation&&a.source);}
});
test("M7 lean keeps the entire central raster at the original width and fixes the base",()=>{
 for(const name of ["lean-left","lean-right"]){
  for(const p of [0,1])assert.equal(BODY_M6.leanOffset(name,p,100),0);
  assert.equal(BODY_M6.leanOffset(name,.5,100),BODY_M6.leanOffset(name,.5,200));
  assert.equal(BODY_M6.leanOffset(name,.5,400),0);
  const calls=[],ctx={drawImage:(...args)=>calls.push(args)};
  BODY_M6.drawPart(ctx,{},name,.5);
  for(const [,sx,sy,sw,sh,dx,dy,dw,dh] of calls.slice(1)){
   assert.ok(dx>=0&&dx+dw<=440&&sy===dy&&sh===dh&&dw>0);
   if(sx===25)assert.equal(sw,dw);
  }
 }
 assert.equal(BODY_M6.leanOffset("lean-left",.5,100),-BODY_M6.leanOffset("lean-right",.5,100));
});
test("M7 weight shift is optional and follows object side",()=>{
 const rolls=[0,0,.8],p=DIRECTOR_M6.plan({kind:"mouse",phase:"appear",side:"right"},()=>rolls.shift());
 assert.deepEqual(p.steps.map(s=>s.clip),["ear-right","lean-right","curious"]);
 const quiet=[0,0,.8];assert.equal(DIRECTOR_M6.plan({kind:"mouse",phase:"appear",mood:"sleepy"},()=>quiet.shift()).steps.length,2);
});
const M7=require("../evaluation/pose-sequence.js");
const art=key=>({width:440,height:440,review:"approved",sourceSha:"a".repeat(40),path:"assets/"+key+".webp",ear:"ok",head:"ok",body:"ok",tail:"ok",color:"ok",expression:"ok"});
test("M7 route refuses missing and unapproved view artwork",()=>{
 const m={front:art("front"),rear:art("rear")};
 const result=M7.build("front-to-rear-left",m);
 assert.equal(result.ready,false);assert.deepEqual(result.missing,["three-quarter-left","side-left","rear-quarter-left"]);
 assert.equal(M7.approved({...art("side-left"),review:"draft"}),false);
 assert.equal(M7.approved({...art("side-left"),path:"https://x/y.webp"}),false);
});
test("M7 approved directional frames play in order and reduced motion selects only the destination",()=>{
 const route="front-to-rear-left",m=Object.fromEntries(M7.ROUTES[route].map(k=>[k,art(k)]));
 const seq=M7.build(route,m);assert.equal(seq.ready,true);assert.equal(M7.sample(seq,0).key,"front");
 assert.equal(M7.sample(seq,160).key,"three-quarter-left");assert.equal(M7.sample(seq,99999).key,"rear");
 assert.deepEqual(M7.build(route,m,{reduced:true}).frames.map(f=>f.key),["rear"]);
});
test("M7 pose sequence cancellation restores origin and rejects stale frame",()=>{
 const route="rear-to-sleep",m=Object.fromEntries(M7.ROUTES[route].map(k=>[k,art(k)]));const seq=M7.build(route,m);
 const shown=[];let queued;const p=M7.create({show:f=>shown.push(f.key),schedule:fn=>{queued=fn;return 1;},unschedule:()=>{}});
 assert.equal(p.start(seq),true);assert.equal(p.start(seq),false);const stale=queued;p.cancel();stale();
 assert.deepEqual(shown,["rear","rear"]);assert.equal(p.active,false);
});

const {speechGraphemes,speechTypingPlan}=require("../cat.js");
test("M7.2 typewriter keeps graphemes together and punctuation pauses",()=>{
 assert.deepEqual(speechGraphemes("か\u3099🐈‍⬛"),["か\u3099","🐈‍⬛"]);
 const p=speechTypingPlan("猫、眠い。次");assert.equal(p.map(x=>x.glyph).join(""),"猫、眠い。次");
 assert.equal(p[0].delay,0);assert.ok(p[2].delay>p[1].delay);assert.ok(p[5].delay>p[2].delay);
 const long=speechTypingPlan("眠い。".repeat(120));assert.ok(long.reduce((n,x)=>n+x.delay,0)<=9000);assert.equal(speechTypingPlan("猫です。")[1].delay,85);
});
test("M7.2 typer cancels old callbacks, preserves full text, and holds after reveal",()=>{
 let serial=0;const jobs=new Map(),run=id=>{const j=jobs.get(id);jobs.delete(id);j?.f();};
 const node=()=>{const c=new Set();return {textContent:"",dataset:{},classList:{add:x=>c.add(x),remove:x=>c.delete(x),contains:x=>c.has(x)},style:{setProperty(){}},removeAttribute(){},setAttribute(){},remove(){},offsetWidth:1};};
 const speech=node(),announced=[];let glyphs=[];
 Object.defineProperty(speech,"textContent",{get:()=>glyphs.map(x=>x.textContent).join(""),set:v=>{glyphs=v?[{textContent:v}]:[];}});
 speech.ownerDocument={createElement:node};speech.replaceChildren=(...x)=>{glyphs=x;};
 speech.cloneNode=()=>node();
 const p=createSpeechPresenter(speech,{appendChild(){}},{schedule:(f,ms)=>{const id=++serial;jobs.set(id,{f,ms});return id;},cancel:id=>jobs.delete(id),reduced:()=>false,announce:x=>announced.push(x)});
 p.show("眠い。");assert.equal(speech.textContent,"眠い。");assert.equal(glyphs.filter(x=>x.classList.contains("speech-unrevealed")).length,2);
 const old=[...jobs.values()][0].f;p.show("猫です。");old();
 assert.equal(speech.textContent,"猫です。");assert.equal(glyphs.filter(x=>x.classList.contains("speech-unrevealed")).length,3);
 for(let i=0;i<3;i++){const id=[...jobs].find(([,j])=>j.ms<170)?.[0];assert.ok(id);run(id);}
 assert.equal(glyphs.filter(x=>x.classList.contains("speech-unrevealed")).length,0);assert.equal(speech.dataset.typing,undefined);
 assert.ok([...jobs.values()].some(j=>j.ms===2400));assert.deepEqual(announced,["眠い。","猫です。"]);
 p.show("魚ではない。");p.finishTyping();assert.equal(speech.dataset.typing,undefined);assert.equal(glyphs.filter(x=>x.classList.contains("speech-unrevealed")).length,0);
});

test("M8 drowsy ear and breath overlap only in independent areas",()=>{
 for(const name of ["drowse-left","drowse-right"]){
  assert.deepEqual(BODY_M6.coordinatedParts(name,0),[]);assert.deepEqual(BODY_M6.coordinatedParts(name,1),[]);
  assert.equal(BODY_M6.coordinatedParts(name,.3).length,1);
  const parts=BODY_M6.coordinatedParts(name,.54);assert.equal(parts.length,2);
  assert.equal(parts[0].name,"breath");assert.equal(parts[1].name,name.endsWith("left")?"ear-left":"ear-right");
  for(const rear of [true,false]){
   const calls=[],ctx={drawImage:(...args)=>calls.push(args)};BODY_M6.drawPart(ctx,{},name,.54,rear);
   assert.ok(calls.slice(1).some(x=>x[2]<145));assert.ok(calls.slice(1).some(x=>x[2]>=258));
   assert.ok(calls.slice(1).every(x=>x[2]<145||x[2]>=258&&x[2]<395));
   const neutral=[];BODY_M6.drawPart({drawImage:(...x)=>neutral.push(x)},{},name,1,rear);assert.equal(neutral.length,1);
  }
 }
});
test("M8 quiet drowsing is rare, resting only, and does not replace direct touch",()=>{
 assert.equal(BODY_M6.choosePart({trigger:"idle",resting:true},()=>.1),"breath");
 const rolls=[.21,.75];assert.equal(BODY_M6.choosePart({trigger:"idle",resting:true},()=>rolls.shift()),"drowse-right");
 assert.equal(BODY_M6.choosePart({trigger:"idle",resting:true},()=>.3),null);
 assert.equal(BODY_M6.choosePart({gesture:"tail",resting:true},()=>.21),null);
});
test("M8 curated words and classic tales expand without duplicate IDs or invented history",()=>{
 assert.equal(WORDS.length,5509);assert.equal(new Set(WORDS).size,WORDS.length);
 assert.equal(ANECDOTES.length,121);assert.equal(new Set(ANECDOTES.map(x=>x.id)).size,121);
 assert.ok(ANECDOTES.slice(81).every(x=>x.kind==="古典説話"&&x.source&&x.url&&x.continuation));
});

const REVIEW_M8=require("../evaluation/pose-review.js");
test("M8 pose comparison uses bounded crops and a common baseline",()=>{
 for(const key of Object.keys(REVIEW_M8.CROPS)){
  const g=REVIEW_M8.geometry(key);
  assert.ok(g.sx>=0&&g.sy>=0&&g.sx+g.sw<=512&&g.sy+g.sh<=512);
  assert.ok(g.dx>=0&&g.dy>=0&&g.dx+g.dw<=440&&g.dy+g.dh<=440);
  assert.ok(Math.abs(g.dy+g.dh-399)<.001);
  assert.ok(Math.abs(g.dw/g.dh-g.sw/g.sh)<.0001);
 }
 assert.equal(REVIEW_M8.geometry("unknown"),null);
});

const M9=require("../evaluation/sleep-review.js");
test("M9 rear ear ranges mirror the opposite front ear while retaining screen direction",()=>{
 for(const side of ["left","right"]){
  const f=BODY_M6.bands("ear-"+(side==="left"?"right":"left"),false)[0],r=BODY_M6.bands("ear-"+side,true)[0];
  assert.equal(r.left,440-f.right);assert.equal(r.right,440-f.left);assert.equal(r.pivot,440-f.pivot);assert.equal(r.sign,-f.sign);
 }
});
test("M9 isolated sleep sequence requires all decoded 440px images and preserves reduced motion",()=>{
 const loaded=Object.fromEntries(Object.keys(M9.FRAME_SPECS).map(k=>[k,{naturalWidth:440,naturalHeight:440}]));
 assert.equal(M9.FRAME_SPECS.sleep.review,"candidate");
 assert.deepEqual(M9.plan("rest",loaded).map(f=>f.key),["front","rear","sleep"]);
 assert.deepEqual(M9.plan("wake",loaded,{reduced:true}).map(f=>f.key),["front"]);
 assert.equal(M9.plan("rest",{...loaded,sleep:{naturalWidth:439,naturalHeight:440}}),null);
});
test("M9 sleep sample player is finite and rejects stale callbacks after cancellation",()=>{
 let queued,shown=[];const p=M9.create({show:k=>shown.push(k),schedule:f=>{queued=f;return 1;},unschedule:()=>{}});
 const frames=[{key:"front",hold:650},{key:"rear",hold:650},{key:"sleep",hold:1100}];
 assert.equal(p.start(frames),true);const old=queued;p.cancel();old();assert.deepEqual(shown,["front","front"]);
 p.start(frames);queued();queued();assert.equal(p.active,false);assert.equal(shown.at(-1),"sleep");
});
test("M9 classical story references retain stable IDs and corrected volume numbering",()=>{
 assert.equal(ANECDOTES.length,121);assert.equal(new Set(ANECDOTES.map(x=>x.id)).size,121);
 assert.ok(ANECDOTES.find(x=>x.id==="uji-025").source.includes("巻2第7話"));
 assert.ok(ANECDOTES.find(x=>x.id==="uji-038").source.includes("巻3第6話"));
});

test("M10 stretch keeps head proportions and feet/base anchored at every sampled phase",()=>{
 for(let k=0;k<=100;k++){
  const p=k/100,parts=BODY_M6.stretchBands(p);
  if(k===0||k===100){assert.deepEqual(parts,[]);continue;}
  assert.equal(parts.length,3);assert.equal(parts[1].sh,parts[1].dh);
  assert.ok(parts[1].sy-parts[1].dy>=0&&parts[1].sy-parts[1].dy<=6);
  assert.equal(parts[2].dy+parts[2].dh,385);
  for(let i=0;i<parts.length;i++){assert.ok(parts[i].dh>0);if(i)assert.ok(Math.abs(parts[i-1].dy+parts[i-1].dh-parts[i].dy)<1e-9);}
 }
 for(const p of [0,1]){const calls=[];BODY_M6.drawPart({drawImage:(...x)=>calls.push(x)},{}, "stretch",p);assert.equal(calls.length,1);}
 assert.equal(BODY_M6.choosePart({trigger:"idle"},()=>.06),"stretch");
 assert.notEqual(BODY_M6.choosePart({trigger:"idle",resting:true},()=>.06),"stretch");
 assert.notEqual(BODY_M6.choosePart({trigger:"touch",gesture:"tail"},()=>.06),"stretch");
});
test("M10 Japanese classical tales retain unique stable IDs and traceable chapter-level sources",()=>{
 const entries=ANECDOTES.slice(105);assert.equal(entries.length,16);
 for(const x of entries){assert.equal(x.kind,"古典説話");assert.equal(x.review,"source-linked");assert.ok(x.theme&&x.source&&x.continuation);assert.match(x.url,/^https:\/\//);}
 assert.equal(new Set(ANECDOTES.map(x=>x.id)).size,121);assert.equal(new Set(ANECDOTES.map(x=>x.text)).size,121);
});
test("M10 all three isolated pose frame files match their registered Git blob hashes",()=>{
 const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
 for(const spec of Object.values(M9.FRAME_SPECS)){
  const bytes=fs.readFileSync(path.resolve(__dirname,"../evaluation",spec.path));
  const sha=crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
  assert.equal(sha,spec.sha);
 }
});

const {ANECDOTE_REACTIONS,anecdoteReaction}=require("../cat.js");
test("M11 every tale has two different immediate and two different delayed opinions",()=>{
 assert.equal(Object.keys(ANECDOTE_REACTIONS).length,ANECDOTES.length);
 for(const a of ANECDOTES){
  const v=ANECDOTE_REACTIONS[a.id];assert.ok(v.label);
  assert.equal(v.immediate.length,2);assert.equal(v.later.length,2);
  assert.equal(new Set([...v.immediate,...v.later]).size,4);
  for(const phase of ["immediate","later"]){
   const p=anecdoteReaction(a.id,phase,()=>0),q=anecdoteReaction(a.id,phase,()=>.999);
   assert.ok(p&&q&&p!==q);assert.equal(anecdoteReaction(a.id,phase,()=>0,{recent:[p]}),q);
   assert.equal(anecdoteReaction(a.id,phase,()=>0,{recent:[p,q]}),null);
   assert.equal(anecdoteReaction(a.id,phase,()=>0,{frequency:x=>x===p?5:0}),q);
  }
 }
});
test("M11 next touch may give an immediate opinion and records original story link",()=>{
 let now=1000;const events=[];
 const memory={mood:()=>"normal",reflect:()=>null,record:(text,meta)=>{const e={text,meta:{...meta,spokenTurn:events.length+1}};events.push(e);return e;}};
 const rolls=[.5,.999,0,0,0,0];const speaker=createSpeaker(()=>rolls.shift()??.5,memory,{clock:()=>now});
 speaker.next();assert.equal(events[0].meta.kind,"anecdote");
 now+=1000;speaker.next();assert.equal(events[1].meta.kind,"anecdote_immediate");
 assert.equal(events[1].meta.anecdoteId,events[0].meta.anecdoteId);assert.equal(events[1].meta.originalTurn,1);
});
test("M11 expired or interrupted immediate opinion never leaks into another conversation",()=>{
 for(const reason of ["timeout","interrupt","rapid"]){
  let now=1000;const events=[];
  const memory={mood:()=>"normal",reflect:()=>null,record:(text,meta)=>{const e={text,meta:{...meta,spokenTurn:events.length+1}};events.push(e);return e;}};
  const rolls=[.5,.999,0,0,0,0];const speaker=createSpeaker(()=>rolls.shift()??.5,memory,{clock:()=>now});
  speaker.next();assert.equal(events[0].meta.kind,"anecdote");
  if(reason==="timeout")now+=91000;
  if(reason==="interrupt")speaker.interject("眠い。",{kind:"rest_notice"});
  speaker.next(reason==="rapid"?"rapid":"tap");
  assert.ok(!events.some(e=>e.meta.kind==="anecdote_immediate"));
 }
});
test("M11 recall requires elapsed time and four later records, survives reload and is once per telling",()=>{
 let now=1000000;const storage=mockStorage();let m=createMemory({storage,clock:()=>now,limit:2});
 const a=ANECDOTES.find(x=>x.id==="konjaku-27-19"),e=m.record(a.text,{kind:"anecdote",anecdoteId:a.id});
 m.record(ANECDOTE_REACTIONS[a.id].immediate[0],{kind:"anecdote_immediate",anecdoteId:a.id,originalTurn:e.meta.spokenTurn});
 for(let i=0;i<3;i++)m.record("にゃ。");
 assert.equal(m.reflect(()=>0,"anecdote"),null);
 now+=600000;m=createMemory({storage,clock:()=>now,limit:2});
 const r=m.reflect(()=>0,"anecdote");assert.ok(r.text.includes("跳ねる油瓶"));assert.equal(r.meta.originalTurn,e.meta.spokenTurn);
 m.record(r.text,r.meta);m=createMemory({storage,clock:()=>now,limit:2});
 assert.equal(m.reflect(()=>0,"anecdote"),null);
});

test("M11 knowledge qualifications and optional previous details survive new subjective reactions",()=>{
 let now=1000000;const m=createMemory({clock:()=>now});
 const a=ANECDOTES.find(x=>x.id==="qin-mercury");m.record(a.text,{kind:"anecdote",anecdoteId:a.id});
 for(let i=0;i<4;i++)m.record("にゃ。");
 now+=600000;const r=m.reflect(()=>0,"anecdote");assert.ok(r.text.includes(a.continuation));
 let time=1000000;const n=createMemory({clock:()=>time});
 const b=ANECDOTES.find(x=>x.id==="konjaku-27-05");n.record(b.text,{kind:"anecdote",anecdoteId:b.id});
 for(let i=0;i<4;i++)n.record("にゃ。");
 time+=600000;const s=n.reflect(()=>0,"anecdote");assert.equal(s.follow[0].text,b.continuation);assert.equal(s.follow[0].meta.kind,"anecdote_detail");
});

const {lookupForSpeech}=require("../cat.js");
test("M12 every anecdote and opinion resolves to the same public topic, never a private utterance",()=>{
 for(const a of ANECDOTES){
  const normal=lookupForSpeech(a.text,{kind:"anecdote",anecdoteId:a.id});
  const opinion=lookupForSpeech("private unrelated text",{kind:"anecdote_immediate",anecdoteId:a.id});
  assert.ok(normal.label&&normal.source&&normal.note);
  assert.equal(normal.category,a.kind);assert.equal(opinion.voice,"猫の感想");
  assert.equal(normal.search,opinion.search);assert.ok(!opinion.search.includes("private"));
  assert.equal(new URL(normal.search).origin,"https://www.google.com");
  if(normal.reference)assert.equal(new URL(normal.reference).protocol,"https:");
 }
 assert.equal(lookupForSpeech("private personal text",{kind:"ordinary"}),null);
 assert.equal(lookupForSpeech("private personal text",{kind:"word"}),null);
 assert.equal(lookupForSpeech("",{kind:"anecdote",anecdoteId:ANECDOTES[0].id}),null);
 assert.ok(lookupForSpeech(WORDS[0],{kind:"word"}).search);
 assert.equal(lookupForSpeech(FISH[0].name,{kind:"fish_shout"}).label,FISH[0].name);
});
test("M12 speaker metadata callback tracks the actual speech without changing its return",()=>{
 const events=[];const s=createSpeaker(()=>0,null,{onEmit:(text,meta)=>events.push({text,meta})});
 assert.equal(s.interject("にゃ。",{kind:"ordinary"}),"にゃ。");
 assert.deepEqual(events,[{text:"にゃ。",meta:{kind:"ordinary"}}]);
});

const {createSpeechGate}=require("../cat.js");
test("M19 speech gate preserves visible text, permits short burst reply before ordinary cooldown",()=>{
 let now=0;const g=createSpeechGate({clock:()=>now,random:()=>.1});
 assert.equal(g.permit(),true);g.display("長い話。","other");
 for(let i=0;i<100;i++){now+=100;assert.equal(g.permit({burst:true}),false);}
 g.display("");assert.equal(g.permit(),false);now+=500;
 assert.equal(g.permit({burst:true}),"cat");g.display("にゃ。","cat");now+=10000;assert.equal(g.permit({special:true}),false);
 g.display("");now+=600;assert.ok(g.permit({burst:true}));
});
test("M19 variable pauses and bounded misses recover even with unlucky random draws",()=>{
 let now=0;const g=createSpeechGate({clock:()=>now,random:()=>.99});
 assert.equal(g.permit(),true);g.display("猫。");g.display("");
 now+=1000;assert.equal(g.permit(),false);
 now+=3000;assert.equal(g.permit(),false);now+=3000;assert.equal(g.permit(),false);now+=3000;assert.equal(g.permit(),true);
});
const {speechHold,createContactPulse}=require("../cat.js");
test("M19 cat murmurs are shorter and pulse is throttled even during rest",()=>{
 assert.ok(speechHold("にゃ。","cat")<speechHold("にゃ。","other"));
 let now=0;const p=createContactPulse({clock:()=>now,random:()=>0});
 assert.equal(p.next(),"twitch");assert.equal(p.next({burst:true}),null);now+=200;assert.equal(p.next({burst:true}),"twitch");
 now+=300;assert.equal(p.next({resting:true}),null);now+=300;assert.equal(p.next({resting:true}),"twitch");
});
test("M19 patience varies between rest cycles and resting never extends from taps",()=>{
 let now=1000;let roll=0;const r=createRestController({clock:()=>now,random:()=>roll});
 r.touch();const a=r.snapshot().patience;for(let i=0;i<24&&!r.status().resting;i++){now+=100;r.touch();}
 const until=r.snapshot().until;assert.ok(until>now);r.touch();assert.equal(r.snapshot().until,until);
 now=until+1;r.touch();roll=.99;now+=60000;r.touch();assert.ok(r.snapshot().patience>a);
});
test("M13 bundled font is the unmodified upstream file and carries OFL notice",()=>{
 const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
 const dir=path.resolve(__dirname,"../assets/fonts"),font=fs.readFileSync(path.join(dir,"DotGothic16-Regular.ttf"));
 assert.equal(crypto.createHash("sha1").update("blob "+font.length+"\0").update(font).digest("hex"),"844fc6373c3d5716eb9bde1d0663d8fffa4f8f06");
 assert.match(fs.readFileSync(path.join(dir,"OFL.txt"),"utf8"),/SIL OPEN FONT LICENSE Version 1\.1/);
});

const {createMetaMemory,createMetaSpeaker,META_MEMORY_KEY}=require("../cat.js");
test("M14 counts actual cat touches separately from environment speech and silence",()=>{
 let now=new Date(2026,11,15,12).getTime();const m=createMetaMemory({clock:()=>now});
 m.touch();m.silent();m.touch();m.speech("鰆",{kind:"fish_shout"});m.environment("fish");m.speech("魚が来た。",{kind:"environment"});m.speech("",{kind:"silence"});m.rest();
 const s=m.snapshot();assert.equal(s.total.touch,2);assert.equal(s.total.speech,2);assert.equal(s.total.quiet,1);assert.equal(s.total.rest,1);assert.equal(s.objects.fish,1);
 now+=86400000;assert.equal(m.snapshot().today.touch,0);assert.equal(m.snapshot().total.touch,2);assert.deepEqual(m.snapshot().objects,{});
});
test("M14 poems distinguish new compositions, quotations and replays",()=>{
 const m=createMetaMemory();
 for(const poemKind of ["haiku","senryu","tanka"])m.speech("作品",{kind:"poem_created",poemKind});
 m.speech("古歌",{kind:"waka_quote"});m.speech("作品",{kind:"poem_replayed",poemKind:"haiku"});
 const t=m.snapshot().total;assert.equal(t.haiku,1);assert.equal(t.senryu,1);assert.equal(t.tanka,1);assert.equal(t.waka,1);assert.equal(t.speech,5);
});
test("M14 local lookup opens and external link clicks are different events",()=>{
 const m=createMetaMemory();m.lookup("lookup","鰆");m.lookup("lookup","鰆");m.lookup("search","鰆");m.lookup("reference","鰆");m.lookup("invalid","鰆");
 const s=m.snapshot();assert.equal(s.total.lookup,2);assert.equal(s.total.search,1);assert.equal(s.total.reference,1);assert.deepEqual(s.topics,[["鰆",2]]);
});
test("M14 persists separate counters without migrating ambiguous legacy totals",()=>{
 const map=new Map([["something-cat.memory.v1",JSON.stringify({totalTaps:999})]]);const storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
 let m=createMetaMemory({storage});assert.equal(m.snapshot().total.touch,0);
 m.touch();m.speech("鰆");m.speech("鰆");m=createMetaMemory({storage});
 assert.equal(m.snapshot().total.touch,1);assert.deepEqual(m.snapshot().last,{text:"鰆",count:2});assert.ok(map.has(META_MEMORY_KEY));assert.equal(JSON.parse(map.get("something-cat.memory.v1")).totalTaps,999);
});
test("M14 two-part observation freezes its value and expires",()=>{
 let now=10000;const m=createMetaMemory({clock:()=>now});for(let i=0;i<5;i++)m.touch();
 const s=createMetaSpeaker(m,{clock:()=>now,random:()=>0,chance:1});
 const a=s.next();assert.equal(a.text,"5回目。");assert.equal(a.meta.value,5);m.touch();now+=10000;
 const b=s.next();assert.equal(b.meta.value,5);assert.equal(b.meta.kind,"meta_detail");assert.match(b.text,/触った回数/);
 assert.equal(s.next(),null);
 now+=120000;const c=s.next();assert.equal(c.meta.value,6);now+=91000;assert.equal(s.next(),null);
});
test("M14 poem meta observations use actual counts without changing poem generator",()=>{
 const m=createMetaMemory();m.speech("作品",{kind:"poem_created",poemKind:"tanka"});
 const s=createMetaSpeaker(m,{random:()=>0,chance:1});const v=s.next({fresh:t=>t.startsWith("今日は短歌")});
 assert.equal(v.text,"今日は短歌を1首詠んだ。");assert.equal(v.meta.value,1);
});
test("M14 empty or unavailable shared statistics never fabricate a global number",()=>{
 const m=createMetaMemory();const s=createMetaSpeaker(m,{random:()=>0,chance:1});
 const v=s.next({fresh:t=>t.includes("みんな")});assert.equal(v,null);
 const unavailable=createMetaMemory({storage:{getItem(){throw Error("disabled")},setItem(){throw Error("disabled")}}});
 unavailable.touch();assert.equal(unavailable.snapshot().total.touch,1);
});
test("M14 optional meta speaker is invoked only through normal speaker selection",()=>{
 const m={mood:()=> "normal",recentTexts:()=>[],record:()=>{}};
 let calls=0,cancels=0;const metaSpeaker={next:()=>{calls++;return {text:"5回目。",meta:{kind:"meta"}};},cancel:()=>cancels++};
 const s=createSpeaker(()=>.5,m,{metaSpeaker});assert.equal(s.next(),"5回目。");assert.equal(calls,1);s.interject("眠い。");assert.equal(cancels,1);
});

const {metaTouchRegion}=require("../cat.js");
test("M15 only coarse on-image regions, never raw coordinates or keyboard location",()=>{
 assert.equal(metaTouchRegion(null,null),null);assert.equal(metaTouchRegion(1.1,.6),null);
 assert.equal(metaTouchRegion(.3,.2),"head");assert.equal(metaTouchRegion(.85,.7),"tail");assert.equal(metaTouchRegion(.5,.7),"belly");assert.equal(metaTouchRegion(.5,.45),"body");
 let now=new Date(2026,11,15,12).getTime();const m=createMetaMemory({clock:()=>now});
 m.touch({region:"head",resting:true,long:true});m.touch({region:"head"});m.touch();m.touch({region:"bad"});
 let s=m.snapshot();assert.equal(s.total.touch,4);assert.equal(s.today.rest_touch,1);assert.equal(s.today.long_touch,1);assert.deepEqual(s.regions,{head:2});
 now+=86400000;s=m.snapshot();assert.deepEqual(s.regions,{});assert.equal(s.total.rest_touch,1);assert.equal(s.today.rest_touch,0);
});
test("M15 haiku metadata tracks known seasonal words and skips replays",()=>{
 let now=new Date(2026,11,10,12).getTime();const m=createMetaMemory({clock:()=>now});const p=makePoem("haiku",()=>0);
 const meta={kind:"poem_created",poemKind:"haiku",kigo:p.kigo};
 m.speech(p.text,meta);m.speech(p.text,{kind:"poem_replayed",poemKind:"haiku",kigo:p.kigo});
 now+=5*86400000;m.speech(p.text,meta);m.speech(p.text,meta);
 const s=m.snapshot();assert.equal(s.total.haiku,3);assert.deepEqual(s.kigo,[[p.kigo,3]]);assert.equal(s.poemGaps.haiku.days,5);
 const v=createMetaSpeaker(m,{clock:()=>now,random:()=>0,chance:1}).next({fresh:t=>t.includes("日ぶりに俳句")});
 assert.equal(v.text,"今日、5日ぶりに俳句を詠んだ。");
 const k=createMetaSpeaker(m,{clock:()=>now,random:()=>0,chance:1}).next({fresh:t=>t.includes("を季語にして")});
 assert.equal(k.meta.value,3);
});
test("M15 actual poetry paths attach metadata without changing the verse",()=>{
 const m={mood:()=> "haiku",record(){},recentTexts:()=>[]};let event;
 const s=createSpeaker(()=>.1,m,{onEmit:(text,meta)=>{event={text,meta};}});
 s.next();assert.equal(event.meta.kind,"poem_created");assert.equal(event.meta.poemKind,"haiku");assert.ok(KIGO.some(k=>k.text===event.meta.kigo&&k.season===event.meta.poemSeason));assert.equal(event.text.split("　").length,3);
 const q=moodUtterance("waka_quote",()=>0,null);assert.equal(q.meta.kind,"waka_quote");assert.ok(q.follow.length>0);
});
test("M15 a storage write failure cannot reload stale counters over in-memory activity",()=>{
 const map=new Map();let fail=false;const storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>{if(fail)throw Error("quota");map.set(k,v);}};
 const m=createMetaMemory({storage});m.touch();fail=true;m.touch();m.touch();assert.equal(m.snapshot().total.touch,3);
});

const {revisePoem}=require("../cat.js");
test("M16 poem revision preserves meter, season and every other line",()=>{
 let seed=275;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const forms=new Set();
 for(const kind of ["haiku","senryu","tanka"])for(let i=0;i<300;i++){
  const p=makePoem(kind,rng),event={text:p.text,at:1000,meta:{kind:"poem_created",poemKind:kind,kigo:p.kigo,poemSeason:p.season,spokenTurn:1}};
  const v=revisePoem(event,rng);assert.ok(v);assert.notEqual(v.text,p.text);
  const changes=v.text.split("　").map((x,j)=>x!==p.parts[j].text?j:-1).filter(x=>x>=0);
  assert.deepEqual(changes,[v.changedLine]);assert.deepEqual(v.readings.map(mora),kind==="tanka"?[5,7,5,7,7]:[5,7,5]);
  assert.equal(v.meta.kigo,p.kigo);assert.equal(v.meta.originalTurn,1);
  if(kind==="haiku"){forms.add(p.form);assert.notEqual(v.changedLine,p.form==="kana"?2:0);}
 }
 assert.equal(forms.size,3);
});
test("M16 unknown historical quotes and older unverified verses are never rewritten",()=>{
 assert.equal(revisePoem({text:"古い歌",at:1,meta:{kind:"waka_quote",poemKind:"tanka",spokenTurn:1}}),null);
 const p=makePoem("haiku",()=>0);assert.equal(revisePoem({text:p.text,at:1,meta:{kind:"poem_created",poemKind:"haiku",spokenTurn:1}}),null);
});
test("M16 recollection retains original, records revision separately and prevents repeated revision after reload",()=>{
 let now=new Date(2026,11,10,10).getTime();const map=new Map(),storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
 let m=createMemory({storage,clock:()=>now,limit:2});const p=makePoem("haiku",()=>0);
 const e=m.record(p.text,{kind:"poem_created",poemKind:"haiku",kigo:p.kigo,poemSeason:p.season});
 assert.equal(m.reflect(()=>0,"poem_revision"),null);now+=2*86400000;
 const r=m.reflect(()=>0,"poem_revision");assert.ok(r);assert.equal(r.follow[0].text,p.text);assert.equal(r.follow[1].meta.originalTurn,e.meta.spokenTurn);assert.notEqual(r.follow[1].text,p.text);
 for(const x of r.follow)m.record(x.text,x.meta);
 m=createMemory({storage,clock:()=>now,limit:2});assert.equal(m.reflect(()=>0,"poem_revision"),null);assert.ok(m.snapshot().archive.some(x=>x.meta.kind==="poem_revised"));
 const counts=createMetaMemory();counts.speech(p.text,e.meta);for(const x of r.follow)counts.speech(x.text,x.meta);
 assert.equal(counts.snapshot().total.haiku,1);assert.equal(counts.snapshot().total.revision,1);
});
test("M16 silent contacts do not accelerate delayed anecdote recollection",()=>{
 let now=1000000;const m=createMemory({clock:()=>now});const a=ANECDOTES[0];m.record(a.text,{kind:"anecdote",anecdoteId:a.id});
 for(let i=0;i<100;i++)m.record("",{kind:"quiet_touch"});
 now+=600000;assert.equal(m.reflect(()=>0,"anecdote"),null);
 for(let i=0;i<4;i++)m.record("にゃ。");assert.ok(m.reflect(()=>0,"anecdote"));
});

const {createAggregateLab}=require("../evaluation/shared-memory-contract.cjs");
test("M16 shared counter lab accepts allowlisted aggregate events and deduplicates retries",()=>{
 let now=Date.parse("2026-12-15T14:59:59Z");const lab=createAggregateLab({clock:()=>now,topicIds:["known-story"]});
 const batch={version:1,batchId:"a".repeat(32),events:[{metric:"touch",topic:null},{metric:"anecdote",topic:"known-story"},{metric:"anecdote_lookup",topic:"known-story"}]};
 assert.deepEqual(lab.submit(batch),{ok:true,duplicate:false});assert.deepEqual(lab.submit(batch),{ok:true,duplicate:true});
 assert.equal(lab.read("touch").total,1);assert.equal(lab.read("anecdote_lookup","known-story").today,1);
 now+=2000;assert.equal(lab.read("touch").today,0);assert.equal(lab.read("touch").total,1);assert.equal(lab.read("touch").scope,"lab");
 assert.equal(lab.submit({...batch,events:[{metric:"speech",topic:null}]}).reason,"id_conflict");assert.equal(lab.read("speech").total,0);
});
test("M16 shared counter lab rejects arbitrary fields, unknown topics and invalid batches atomically",()=>{
 const lab=createAggregateLab({topicIds:["known-story"]});const base={version:1,batchId:"b".repeat(32)};
 const touch={metric:"touch",topic:null};
 for(const bad of [{metric:"touch",topic:null,text:"private"},{metric:"anecdote",topic:"unknown"},{metric:"ip",topic:null},{metric:"touch",topic:"known-story"}]){
  assert.equal(lab.submit({...base,events:[touch,bad]}).ok,false);assert.equal(lab.read("touch").total,0);
 }
 assert.equal(lab.submit({...base,events:[touch],userId:"private"}).ok,false);
 assert.equal(lab.submit({...base,events:Array(41).fill(touch)}).ok,false);assert.equal(lab.read("anecdote","unknown"),null);
 assert.equal(lab.submit({...base,events:[touch]}).ok,true);
});

test("M18 day history stores active dates only and survives reload",()=>{
 let now=new Date(2026,11,10,12).getTime();const map=new Map(),storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
 let m=createMetaMemory({storage,clock:()=>now});m.touch();m.touch();m.speech("句",{kind:"poem_created",poemKind:"haiku"});
 now+=3*86400000;m.touch();m=createMetaMemory({storage,clock:()=>now});
 let s=m.snapshot();assert.equal(s.days.length,1);assert.equal(s.days[0].counts.touch,2);assert.equal(s.days[0].counts.haiku,1);assert.equal(s.today.touch,1);
 const noYesterday=createMetaSpeaker(m,{clock:()=>now,random:()=>0,chance:1}).next({fresh:t=>t.startsWith("昨日は")});assert.equal(noYesterday,null);
 now+=86400000;m.touch();s=m.snapshot();assert.equal(s.days.length,2);
 const yesterday=createMetaSpeaker(m,{clock:()=>now,random:()=>0,chance:1}).next({fresh:t=>t.startsWith("昨日は")});
 assert.equal(yesterday.text,"昨日は1回触られた。");
});
test("M18 prediction is fiction, stored only on actual emission and reviewed once",()=>{
 let now=new Date(2026,11,10,12).getTime();const m=createMetaMemory({clock:()=>now});
 for(let i=0;i<3;i++){m.touch();now+=86400000;}m.touch();
 const make=()=>createMetaSpeaker(m,{clock:()=>now,random:()=>0,chance:1});
 const p=make().next({fresh:t=>t==="今日は俳句を詠む気がする。"});assert.equal(p.meta.scope,"fiction");assert.equal(m.snapshot().prediction,null);m.speech(p.text,p.meta);assert.equal(m.snapshot().prediction,"haiku");
 assert.equal(make().next({fresh:t=>t===p.text}),null);
 m.speech("句",{kind:"poem_created",poemKind:"haiku"});now+=86400000;m.touch();
 const v=make().next({fresh:t=>t.includes("俳句を詠む気がすると言ったね")});assert.equal(v.meta.value,1);assert.match(v.text,/1句詠んだ/);m.speech(v.text,v.meta);assert.equal(make().next({fresh:t=>t.includes("俳句を詠む気がすると言ったね")}),null);
});
test("M18 calendar rollback clears ambiguous days while keeping totals; history expires",()=>{
 let now=new Date(2026,11,10,12).getTime();const m=createMetaMemory({clock:()=>now});m.touch();now+=86400000;m.touch();assert.equal(m.snapshot().days.length,1);
 now-=2*86400000;m.touch();assert.equal(m.snapshot().days.length,0);assert.equal(m.snapshot().total.touch,3);
 now+=401*86400000;m.touch();assert.equal(m.snapshot().days.length,0);assert.equal(m.snapshot().total.touch,4);
});
test("M18 one-year memory needs the exact retained calendar date",()=>{
 let now=new Date(2025,11,15,12).getTime();const m=createMetaMemory({clock:()=>now});m.speech("句",{kind:"poem_created",poemKind:"haiku"});
 now=new Date(2026,11,15,12).getTime();m.touch();
 const v=createMetaSpeaker(m,{clock:()=>now,random:()=>0,chance:1}).next({fresh:t=>t.startsWith("去年の今日も")});
 assert.equal(v.text,"去年の今日も、俳句を1句詠んでいた。");
});

const {BODY_CONTACT_LINES,bodyContactRegion}=require("../cat.js");
test("M20 six region banks contain 372 distinct authored replies",()=>{
 assert.deepEqual(Object.keys(BODY_CONTACT_LINES),["ear","tail","belly","paw","face","body"]);
 const lines=Object.values(BODY_CONTACT_LINES).flat();
 assert.equal(lines.length,372);assert.equal(new Set(lines).size,372);
 assert.ok(Object.values(BODY_CONTACT_LINES).every(xs=>xs.length===62&&Object.isFrozen(xs)));
});
test("M20 hit regions follow original front and mirrored rear without claiming hidden anatomy",()=>{
 for(const [x,y,region] of [[.24,.19,"ear"],[.63,.19,"ear"],[.85,.65,"tail"],[.44,.68,"belly"],[.25,.84,"paw"],[.57,.84,"paw"],[.45,.44,"face"],[.16,.73,"body"]])assert.equal(bodyContactRegion(x,y),region,x+","+y);
 assert.equal(bodyContactRegion(null,null),null);assert.equal(bodyContactRegion(.02,.02),null);
 assert.equal(bodyContactRegion(POSE_M6.touchX(.15,true),.65,true),"tail");
 assert.equal(bodyContactRegion(POSE_M6.touchX(.76,true),.19,true),"ear");
 assert.equal(bodyContactRegion(.44,.68,true),"body");
 assert.equal(bodyContactRegion(.25,.84,true),"body");
 assert.equal(bodyContactRegion(.45,.44,true),"body");
});
test("M20 anatomical replies favor the touched region, remain fresh and preserve general fallback",()=>{
 for(const region of Object.keys(BODY_CONTACT_LINES)){
  const events=[],memory={mood:()=>"normal",reflect:()=>null,record:(text,meta)=>events.push({text,meta})};
  const s=createSpeaker(()=>0,memory);
  let run=0,maxRun=0,specific=0;for(let i=0;i<50;i++){const text=s.catReply("rapid",region);assert.ok(text);const e=events.at(-1);if(e.meta.region){assert.equal(e.meta.region,region);assert.ok(BODY_CONTACT_LINES[region].includes(text));specific++;}if(!e.meta.generic){run++;maxRun=Math.max(run,maxRun);}else run=0;}assert.ok(specific>0&&specific<50);assert.ok(maxRun<=3);
  assert.equal(new Set(events.slice(0,41).map(e=>e.text)).size,41);
  const v=createSpeaker(()=>0,memory).next("tap",region);
  assert.ok(BODY_CONTACT_LINES[region].includes(v));
 }
 const generic=createSpeaker(()=>0,{mood:()=>"normal",record(){},reflect:()=>null});
 assert.equal(generic.catReply("tap",null),"にゃ。");
});

const {TOUCH_SEQUENCE_LINES,TOUCH_PATTERN_LINES,TOUCH_COMMANDS,createTouchSequence}=require("../cat.js");
test("M21 every ordered anatomical pair including same-region pairs has distinct authored responses",()=>{
 const regions=Object.keys(BODY_CONTACT_LINES);
 for(const a of regions)for(const b of regions)assert.equal(TOUCH_SEQUENCE_LINES[a+">"+b].length,2);
 const lines=[...Object.values(TOUCH_SEQUENCE_LINES).flat(),...Object.values(TOUCH_PATTERN_LINES).flat()];
 assert.equal(lines.length,90);assert.equal(new Set(lines).size,90);
});
test("M21 touch history recognizes repeats, returns, tours and resets at unknown/rest/long gap",()=>{
 let now=0;const s=createTouchSequence({clock:()=>now});
 const tap=(r,opts)=>{now+=500;return s.record(r,opts);};
 assert.equal(tap("ear").pair,null);assert.equal(tap("tail").pair,"ear>tail");assert.equal(tap("ear").pattern,"return");
 assert.equal(tap("face").pattern,"tour");tap("face");assert.equal(tap("face").pattern,"repeat");
 assert.equal(tap(null).pair,null);assert.equal(tap("paw").pair,null);now+=6000;assert.equal(tap("tail").pair,null);
 assert.equal(tap("ear",{resting:true}).pair,null);assert.equal(tap("ear").pair,null);assert.equal(tap("tail",{rear:true}).pair,null);
});
test("M21 command order, near miss, cooldown and expiry are truthful",()=>{
 let now=0;const s=createTouchSequence({clock:()=>now});
 const tap=r=>{now+=600;return s.record(r);};
 const cmd=TOUCH_COMMANDS.find(x=>x.id==="long_story");
 for(const r of cmd.steps.slice(0,-1))assert.equal(tap(r).command,null);
 const miss=tap("face");assert.equal(miss.command,null);assert.equal(miss.near,"long_story");
 s.clearNear();assert.equal(tap("belly").near,null);
 s.reset();for(const r of cmd.steps.slice(0,-1))tap(r);
 assert.equal(tap(cmd.steps.at(-1)).command,"long_story");
 for(const r of cmd.steps)assert.equal(tap(r).command,null);
 now+=61000;for(const r of cmd.steps.slice(0,-1))tap(r);
 assert.equal(tap(cmd.steps.at(-1)).command,"long_story");
 for(const q of TOUCH_COMMANDS){let at=0;const v=createTouchSequence({clock:()=>at});let result;for(const r of q.steps){at+=500;result=v.record(r);}assert.equal(result.command,q.id);}
});
test("M21 ordered replies, near hints and complete clues can be selected",()=>{
 const memory={mood:()=>"normal",record(){},reflect:()=>null};
 const a=createSpeaker(()=>0,memory);
 assert.ok(TOUCH_SEQUENCE_LINES["ear>tail"].includes(a.catReply("tap","tail",{pair:"ear>tail"})));
 assert.match(a.catReply("tap","face",{pair:"ear>face",near:"long_story"}),/惜しかった.*耳、前足、耳、しっぽ/);
 const rolls=[.99,0,0];const b=createSpeaker(()=>rolls.shift()??0,memory);
 assert.equal(b.catReply("tap","tail",{pair:"ear>tail"}),TOUCH_COMMANDS[0].hint);
});
test("M21 commands produce actual long fictional story, metrical poems and a fish shout",()=>{
 const events=[],memory={mood:()=>"normal",record:(text,meta)=>events.push({text,meta}),reflect:()=>null};
 const s=createSpeaker(()=>0,memory);
 assert.ok(s.command("long_story").length>=120);assert.equal(events.at(-1).meta.fiction,true);
 for(const kind of ["tanka","haiku"]){const text=s.command(kind);assert.equal(text.split("　").length,kind==="tanka"?5:3);assert.equal(events.at(-1).meta.kind,"poem_created");assert.equal(events.at(-1).meta.commandId,kind);}
 const fish=s.command("fish");assert.ok(FISH.some(f=>f.name===fish));assert.equal(events.at(-1).meta.kind,"fish_shout");
 assert.equal(s.command("not-a-command"),"");
});

const {ADVANCED_TOUCH_COMMANDS,advancedTouchCommand}=require("../cat.js");
test("M22 advanced commands distinguish hold length, left/right, rhythm, slow tour and butterfly",()=>{
 const simulate=(steps,opts={})=>{let now=0;const s=createTouchSequence({clock:()=>now});let v;for(const step of steps){now+=step.gap??1000;v=s.record(step.region,{...step,...opts});}return v.command;};
 assert.equal(simulate([{region:"ear",duration:1499}]),null);
 assert.equal(simulate([{region:"ear",duration:1500}]),"ear_secret");
 assert.equal(simulate([{region:"ear",duration:1500}],{resting:true}),null);
 const paws=["left","right","left","right"].map(side=>({region:"paw",side}));
 assert.equal(simulate(paws),"paw_song");assert.equal(simulate(paws.map(x=>({...x,side:"left"}))),null);
 assert.equal(simulate(paws.map(x=>({...x,side:null}))),null);
 const rhythm=[1000,900,1050,1000].map(gap=>({region:"body",gap}));
 assert.equal(simulate(rhythm),"body_rhythm");assert.equal(simulate(rhythm.map((x,i)=>({...x,gap:i===2?1300:x.gap}))),null);
 const tour=["ear","face","belly","paw","tail"].map(region=>({region,gap:1500}));
 assert.equal(simulate(tour),"slow_tour");assert.equal(simulate(tour.map(x=>({...x,gap:500}))),null);
 const butterfly=["ear","face","ear"].map(region=>({region}));
 assert.equal(simulate(butterfly),null);assert.equal(simulate(butterfly,{environment:"butterfly"}),"butterfly_verse");
 assert.equal(simulate(butterfly,{environment:"moth"}),null);
});
test("M22 advanced commands emit actual content, with unique IDs and real instructions",()=>{
 const ids=[...TOUCH_COMMANDS,...ADVANCED_TOUCH_COMMANDS].map(x=>x.id);assert.equal(ids.length,9);assert.equal(new Set(ids).size,9);
 const events=[],s=createSpeaker(()=>0,{mood:()=>"normal",record:(text,meta)=>events.push({text,meta}),reflect:()=>null});
 for(const q of ADVANCED_TOUCH_COMMANDS){assert.ok(q.hint.length>15);assert.ok(q.lines.includes(s.command(q.id)));assert.equal(events.at(-1).meta.commandId,q.id);}
 assert.ok(s.command("slow_tour").length>=120);
});
test("M22 command knowledge is counted only on actual hint or effect emission and survives reload",()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
 let m=createMetaMemory({storage});const q=ADVANCED_TOUCH_COMMANDS[0];
 m.speech("惜しかった。",{kind:"contact_murmur",sequenceHint:q.id});
 assert.equal(m.snapshot().commands[q.id].taught,0);
 m.speech(q.lines[0],{kind:"touch_command",commandId:q.id});assert.equal(m.snapshot().commands[q.id].usedAfterHint,0);
 m.speech(q.hint,{kind:"contact_murmur",sequenceHint:q.id});
 m.speech(q.lines[1],{kind:"touch_command",commandId:q.id});
 m=createMetaMemory({storage});assert.deepEqual(m.snapshot().commands[q.id],{taught:1,used:2,usedAfterHint:1});
 assert.ok(createMetaSpeaker(m,{random:()=>0,chance:1}).next({fresh:t=>t.includes("猫の秘密")&&t.includes("2回")}));
});

const {DIALOGUE_TOUCH_COMMANDS,createQuietDialogue}=require("../cat.js");
test("M23 recognizes two distinct dialogue recipes while preserving old commands",()=>{
 for(const [steps,id] of [[["face","body","paw"],"quiet_wait"],[["ear","body","face"],"answer_paw"]]){
  let now=0;const s=createTouchSequence({clock:()=>now});let v;
  for(const region of steps){now+=800;v=s.record(region);}
  assert.equal(v.command,id);
 }
 assert.equal(new Set([...TOUCH_COMMANDS,...ADVANCED_TOUCH_COMMANDS,...DIALOGUE_TOUCH_COMMANDS].map(q=>q.id)).size,11);
});
test("M23 quiet waiting requires real elapsed time and is cancelled by further contact",()=>{
 let now=100;const d=createQuietDialogue({clock:()=>now,random:()=>0});
 assert.equal(d.begin("quiet_wait"),4000);now+=3999;assert.equal(d.poll(),null);now++;assert.equal(d.poll(),"quiet_wait");assert.equal(d.poll(),null);
 d.begin("quiet_wait");now+=1000;assert.equal(d.interruptWait(),"quiet_wait");now+=5000;assert.equal(d.poll(),null);
 d.begin("quiet_wait");assert.equal(d.touch("paw").near,"quiet_wait");assert.equal(d.phase,null);
 d.begin("quiet_wait");d.reset();now+=5000;assert.equal(d.poll(),null);
});
test("M23 invitation accepts an answer only after the speech has ended and before deadline",()=>{
 let now=0;const d=createQuietDialogue({clock:()=>now});
 d.begin("answer_paw");assert.equal(d.touch("paw").command,null);assert.equal(d.phase,"prompt");
 d.speechEnded();now+=5000;assert.equal(d.touch("paw").command,"answer_paw");assert.equal(d.phase,null);assert.equal(d.touch("paw").command,null);
 d.begin("answer_paw");d.speechEnded();assert.equal(d.touch("ear").near,"answer_paw");
 d.begin("answer_paw");d.speechEnded();now+=12001;assert.deepEqual(d.touch("paw"),{command:null,near:null});
});
test("M23 actual instruction and outcome are distinct; prior hint acknowledgement is grounded",()=>{
 const events=[],m={mood:()=>"normal",record:(text,meta)=>events.push({text,meta}),reflect:()=>null};
 const s=createSpeaker(()=>0,m,{commandKnowledge:id=>id==="quiet_wait"?{taught:1,used:1}:null});
 const invite=s.invite("answer_paw");assert.match(invite,/前足/);assert.equal(events.at(-1).meta.kind,"touch_invitation");assert.equal(events.at(-1).meta.commandId,undefined);
 assert.match(s.command("quiet_wait"),/^前にもこの触り方をしたね。/);
 const q=DIALOGUE_TOUCH_COMMANDS.find(x=>x.id==="answer_paw");assert.ok(q.lines.includes(s.command(q.id)));
 const stats=createMetaMemory();stats.speech(invite,{kind:"touch_invitation",invitationId:q.id});assert.equal(stats.snapshot().commands[q.id],undefined);
 stats.speech(q.lines[0],{kind:"touch_command",commandId:q.id});assert.equal(stats.snapshot().commands[q.id].used,1);
});

const {LITERARY_TOUCH_COMMANDS,seasonTouchLine,commandRevision}=require("../cat.js");
test("M24 literary recipes do not preempt existing 11 recipes",()=>{
 const cases=[...TOUCH_COMMANDS.map(q=>({id:q.id,steps:q.steps.map(region=>({region}))})),
 {id:"ear_secret",steps:[{region:"ear",duration:1600}]},
 {id:"paw_song",steps:["left","right","left","right"].map(side=>({region:"paw",side}))},
 {id:"body_rhythm",steps:Array.from({length:4},()=>({region:"body"}))},
 {id:"slow_tour",steps:["ear","face","belly","paw","tail"].map(region=>({region,gap:1500}))},
 {id:"butterfly_verse",steps:["ear","face","ear"].map(region=>({region,environment:"butterfly"}))},
 {id:"quiet_wait",steps:["face","body","paw"].map(region=>({region}))},
 {id:"answer_paw",steps:["ear","body","face"].map(region=>({region}))},
 ...LITERARY_TOUCH_COMMANDS.map(q=>({id:q.id,steps:q.steps.map(region=>({region}))}))];
 assert.equal(cases.length,13);assert.equal(new Set(cases.map(x=>x.id)).size,13);
 for(const q of cases){let now=0;const s=createTouchSequence({clock:()=>now});for(let i=0;i<q.steps.length;i++){const step=q.steps[i];now+=step.gap??1000;assert.equal(s.record(step.region,step).command,i===q.steps.length-1?q.id:null,q.id+" step "+i);}}
});
test("M24 local season and time determine 16 different lines without claiming weather",()=>{
 const values=new Set();for(const [month,season] of [[2,"春"],[5,"夏"],[8,"秋"],[11,"冬"]])for(const [hour,part] of [[8,"朝"],[12,"昼"],[17,"夕方"],[22,"夜"]]){
  const at=new Date(2026,month,15,hour).getTime(),line=seasonTouchLine(at);
  assert.ok(line.startsWith(season+"の"+part+"。"));values.add(line);
  const events=[],s=createSpeaker(()=>0,{record:(text,meta)=>events.push({text,meta})},{clock:()=>at});
  assert.equal(s.command("time_season"),line);assert.equal(events.at(-1).meta.commandId,"time_season");
 }
 assert.equal(values.size,16);assert.equal(seasonTouchLine(NaN),null);
});
test("M24 revision selects only genuine eligible originals and never revises a quote",()=>{
 let now=Date.UTC(2026,11,10);const m=createMemory({clock:()=>now});const p=makePoem("tanka",()=>0);
 const e=m.record(p.text,{kind:"poem_created",poemKind:"tanka"});
 m.record("古い歌",{kind:"waka_quote",poemKind:"tanka"});
 assert.equal(commandRevision(m.snapshot(),now,()=>0),null);now+=86400000;
 const v=commandRevision(m.snapshot(),now,()=>0);assert.equal(v.original.text,p.text);assert.notEqual(v.revision.text,p.text);
 assert.equal(v.revision.meta.originalTurn,e.meta.spokenTurn);assert.deepEqual(v.revision.readings.map(mora),[5,7,5,7,7]);
 assert.equal(commandRevision(m.snapshot(),now,()=>0,[e.meta.spokenTurn]),null);
 m.record(v.revision.text,v.revision.meta);assert.equal(commandRevision(m.snapshot(),now,()=>0),null);
});
test("M24 command replays an actual poem before revision; no false composition or use count",()=>{
 let now=Date.UTC(2026,11,10);const m=createMemory({clock:()=>now}),stats=createMetaMemory({clock:()=>now});
 const s=createSpeaker(()=>0,m,{clock:()=>now,onEmit:(text,meta)=>stats.speech(text,meta)});
 assert.match(s.command("revise_memory"),/まだ見つからない/);assert.equal(stats.snapshot().commands.revise_memory,undefined);
 const p=makePoem("tanka",()=>0);m.record(p.text,{kind:"poem_created",poemKind:"tanka"});now+=86400000;
 assert.match(s.command("revise_memory"),/以前詠んだ短歌/);assert.equal(stats.snapshot().commands.revise_memory,undefined);
 assert.equal(s.next(),p.text);assert.equal(stats.snapshot().total.revision,0);
 const revised=s.next();assert.notEqual(revised,p.text);assert.equal(stats.snapshot().total.revision,1);assert.equal(stats.snapshot().total.tanka,0);assert.equal(stats.snapshot().commands.revise_memory.used,1);
 assert.match(s.next(),/一か所だけ/);assert.match(s.command("revise_memory"),/まだ見つからない/);
});

test("M25 shorter pauses do not interrupt visible text or cut long reading time",()=>{
 let now=0;const g=createSpeechGate({clock:()=>now,random:()=>.5});
 assert.equal(g.permit(),true);g.display("長い話。","other");now+=10000;assert.equal(g.permit(),false);
 g.display("");now+=1124;assert.equal(g.permit(),false);now++;assert.equal(g.permit(),true);
 assert.equal(speechHold("にゃ。","cat"),1000);assert.equal(speechHold("猫です。"),2400);assert.equal(speechHold("あ".repeat(200)),10000);
});
test("M25 seeded contact speech samples retain literature and avoid touch dominance",()=>{
 for(const mood of ["normal","buddhist","history"]){
  let seed=20261215;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const stats={n:0,contact:0,poems:0,anecdotes:0,run:0,maxRun:0};
  const m={mood:()=>mood,reflect:()=>null,record:(text,meta)=>{if(!text)return;stats.n++;if(meta.kind==="gesture"||meta.kind==="contact_murmur"&&!meta.generic){stats.contact++;stats.run++;stats.maxRun=Math.max(stats.maxRun,stats.run);}else stats.run=0;if(meta.kind==="poem_created"||meta.kind==="waka_quote")stats.poems++;if(meta.kind==="anecdote")stats.anecdotes++;}};
  const s=createSpeaker(random,m);
  for(let i=0;i<3000;i++)s.next("tail","tail",{pair:"ear>tail"});
  assert.ok(stats.contact/stats.n<.30,JSON.stringify({mood,...stats}));assert.ok(stats.poems>20);assert.ok(stats.anecdotes>10);
  console.log("M25 speech distribution",mood,JSON.stringify(stats));
 }
});
test("M25 prevents independently repeating the same Buddhist catchphrase in dreams",()=>{
 const m={mood:()=>"normal",record(){},reflect:()=>null,recentTexts:()=>["色即是空。"]};
 const s=createSpeaker(()=>0,m);
 const v=s.interject("……色即是空……。",{kind:"rest_dream"});assert.ok(v);assert.doesNotMatch(v,/色即是空|空即是色/);
});

// M26a: calendar greeting is deliberately independent of ordinary speaker randomness.
const DailyTopic=require("../daily-topic.js");
test("M26a curated dates are unique, valid and sourced",()=>{
 const ids=new Set();for(const t of DailyTopic.TOPICS){assert.ok(!ids.has(t.id));ids.add(t.id);const d=new Date(Date.UTC(t.year,t.month-1,t.date));assert.equal(d.getUTCFullYear(),t.year);assert.equal(d.getUTCMonth()+1,t.month);assert.equal(d.getUTCDate(),t.date);assert.equal(new URL(t.url).protocol,"https:");assert.ok(t.source&&t.label&&t.verb);}
 assert.equal(ids.size,37);
});
test("M26a correct anniversary, birthday and elapsed civil days including leap day",()=>{
 const a=DailyTopic.choose(new Date(2026,11,16,10));assert.equal(a.meta.dailyTopicId,"austen");assert.equal(a.meta.dailyForm,"birthday");assert.match(a.text,/251年前/);
 const b=DailyTopic.choose(new Date(2026,8,24,10));assert.equal(b.meta.dailyTopicId,"bennu");assert.match(b.text,/3年前の今日/);
 const w=DailyTopic.TOPICS.find(t=>t.id==="windows");const others=DailyTopic.TOPICS.filter(t=>t.id!==w.id).map(t=>t.id);
 const c=DailyTopic.choose(new Date(2026,11,15,10),others);assert.equal(c.meta.dailyTopicId,"windows");assert.equal(c.meta.elapsedDays,(Date.UTC(2026,11,15)-Date.UTC(1985,10,20))/86400000);assert.equal(c.meta.dailyForm,"elapsed");
 const l=DailyTopic.choose(new Date(2024,1,29,10),others);assert.equal(l.meta.dailyTopicId,"windows");assert.equal(l.meta.elapsedDays,(Date.UTC(2024,1,29)-Date.UTC(1985,10,20))/86400000);
 assert.equal(DailyTopic.choose(NaN),null);assert.equal(DailyTopic.choose(new Date(1600,0,1)),null);
});
test("M26a one greeting per civil day survives reload and storage failure",()=>{
 let now=new Date(2026,11,16,10).getTime();const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const first=DailyTopic.create({storage,clock:()=>now});assert.ok(first.next());assert.equal(first.next(),null);assert.equal(DailyTopic.create({storage,clock:()=>now}).next(),null);
 now=new Date(2026,11,17,10).getTime();assert.equal(first.next().meta.dailyTopicId,"wright");assert.equal(DailyTopic.create({storage,clock:()=>now}).next(),null);
 now=new Date(2026,11,16,10).getTime();assert.equal(first.next(),null);
 const blocked=DailyTopic.create({storage:{getItem(){throw Error("blocked");},setItem(){throw Error("blocked");}},clock:()=>now});assert.ok(blocked.next());assert.equal(blocked.next(),null);
});
test("M26a all dates have a sourced line, recent elapsed topics rotate",()=>{
 const ids=[];for(let i=0;i<366;i++){const at=new Date(2024,0,i+1,12);const q=DailyTopic.choose(at,ids.slice(-10));assert.ok(q?.text);const detail=DailyTopic.lookup(q.meta);assert.ok(detail.reference.startsWith("https://"));if(q.meta.dailyForm==="elapsed")assert.ok(!ids.slice(-10).includes(q.meta.dailyTopicId));ids.push(q.meta.dailyTopicId);}
});
test("M26a speaker preserves pending literary chain and never consumes greeting on long input",()=>{
 let calls=0;const q={text:"今日の話。",meta:{kind:"daily_topic",dailyTopicId:"windows"}};const dailyTopic={next(){calls++;return q;}};
 const s=createSpeaker(()=>.04,null,{dailyTopic});assert.equal(s.next("long"),CHAINS[0].lines[0]);assert.equal(calls,0);
 for(const line of CHAINS[0].lines.slice(1))assert.equal(s.next(),line);assert.equal(calls,0);
 assert.equal(s.next(),q.text);assert.equal(calls,1);assert.equal(require("../cat.js").lookupForSpeech(q.text,q.meta).reference,DailyTopic.TOPICS.find(t=>t.id==="windows").url);
});

test("M26b added literary birthdays use Gregorian dates and source pages",()=>{for(const [id,y,m,d] of [["akutagawa",1892,3,1],["ichiyo",1872,5,2],["shiki",1867,10,14],["umeko",1864,12,31],["fukuzawa",1835,1,10]]){const q=DailyTopic.choose(new Date(2026,m-1,d,12));assert.equal(q.meta.dailyTopicId,id);assert.equal(q.meta.dailyForm,"birthday");assert.equal(q.meta.elapsedDays,(Date.UTC(2026,m-1,d)-Date.UTC(y,m-1,d))/86400000);assert.match(DailyTopic.lookup(q.meta).reference,/^https:\/\/www\.ndl\.go\.jp\//);}});


// M27: more "today" topics without interrupting the cat's other speech.
test("M27 bonus daily facts have a gap, daily cap and distinct topics across reload",()=>{
 let now=new Date(2026,11,16,10).getTime();const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const make=()=>DailyTopic.create({storage,clock:()=>now,random:()=>0});
 let p=make();assert.equal(p.extra(),null);const first=p.next();assert.equal(first.meta.dailyTopicId,"austen");
 const ids=[first.meta.dailyTopicId];
 for(let j=0;j<DailyTopic.EXTRA_LIMIT;j++){
  for(let i=1;i<(j===0?DailyTopic.FIRST_EXTRA_GAP:DailyTopic.EXTRA_GAP);i++)assert.equal(p.extra(),null);
  const q=p.extra();assert.ok(q);assert.ok(!ids.includes(q.meta.dailyTopicId));ids.push(q.meta.dailyTopicId);
  if(j===0){assert.equal(q.meta.dailyTopicId,"tea");p=make();assert.equal(p.next(),null);}
  if(j===1){assert.equal(q.meta.dailyForm,"word");assert.match(q.text,/今日の言葉/);assert.match(decodeURIComponent(DailyTopic.lookup(q.meta).search),/ 意味$/);}
 }
 for(let i=0;i<20;i++)assert.equal(p.extra(),null);
 p=make();assert.equal(p.next(),null);for(let i=0;i<20;i++)assert.equal(p.extra(),null);
 now=new Date(2026,11,17,10).getTime();assert.equal(p.extra(),null);assert.equal(p.next().meta.dailyTopicId,"wright");
 for(let i=1;i<DailyTopic.FIRST_EXTRA_GAP;i++)assert.equal(p.extra(),null);assert.ok(p.extra());
 now=new Date(2026,11,16,11).getTime();assert.equal(p.next(),null);assert.equal(p.extra(),null);
});
test("M27 bonus date lines are correct at leap day and year boundary; word is stable",()=>{
 const leap=new Date(2024,1,29,12);
 const b=DailyTopic.bonusCandidates(leap);
 const by=id=>b.find(x=>x.meta.dailyTopicId===id);
 assert.equal(by("calendar-date").text,"今日は2月29日、木曜日。");
 assert.equal(by("calendar-year").text,"今日は今年の60日目。");
 assert.equal(by("calendar-nextyear").text,"新しい年まで、今日からあと307日。");
 assert.equal(DailyTopic.bonusCandidates(new Date(2024,11,31,12)).find(x=>x.meta.dailyTopicId==="calendar-nextyear").text,"明日は新しい年だね。");
 assert.equal(DailyTopic.bonusCandidates(new Date(2024,1,29,23)).find(x=>x.meta.dailyTopicId==="daily-word").text,by("daily-word").text);
 assert.deepEqual(DailyTopic.bonusCandidates(NaN),[]);
 assert.equal(DailyTopic.lookup(by("calendar-year").meta),null);
});
test("M27 bonus respects chance and storage failure; rejected recent lines do not consume a slot",()=>{
 let draw=1;const p=DailyTopic.create({clock:()=>new Date(2026,11,18,10),random:()=>draw,storage:{getItem(){throw Error("blocked");},setItem(){throw Error("blocked");}}});
 assert.ok(p.next());for(let i=0;i<20;i++)assert.equal(p.extra(),null);
 draw=0;assert.equal(p.extra(),null);assert.equal(p.extra({fresh:()=>false}),null);assert.ok(p.extra().text);
});
test("M27 extra provider cannot interrupt chains, strict moods, long/rapid or near commands",()=>{
 let calls=0;const dailyTopic={next:()=>null,extra(){calls++;return null;}};
 const s=createSpeaker(()=>.04,null,{dailyTopic});
 s.next("long");assert.equal(calls,0);
 for(const line of CHAINS[0].lines.slice(1))assert.equal(s.next(),line);
 assert.equal(calls,0);s.next();assert.equal(calls,1);
 for(const [mood,gesture,context] of [["quiet","tap",null],["fish","tap",null],["normal","rapid",null],["normal","long",null],["normal","tap",{near:"quiet_wait"}]]){
  const m={mood:()=>mood,record(){},reflect:()=>null};createSpeaker(()=>.99,m,{dailyTopic}).next(gesture,null,context);
 }
 assert.equal(calls,1);
});
test("M31 all 100 catalogued waka retain safe lookup throughout the chain",()=>{
 const poems=require("../cat.js").WAKA_CHAINS;
 assert.deepEqual(poems.slice(0,5).map(x=>x.wakaNumber),[9,10,33,57,5]);
 assert.deepEqual(poems.map(x=>x.wakaNumber).sort((a,b)=>a-b),Array.from({length:100},(_,i)=>i+1));
 for(let i=0;i<poems.length;i++){
  const c=poems[i],q=moodUtterance("waka_quote",()=> (i+.5)/poems.length,null);
  assert.equal(q.next,c.lines[0]);const sequence=[{text:q.next,meta:q.meta},...q.follow];
  assert.equal(sequence.length,c.lines.length);
  sequence.forEach((e,j)=>{
   assert.equal(e.meta.wakaNumber,c.wakaNumber);assert.equal(e.meta.wakaPart,j);
   const x=lookupForSpeech(e.text,e.meta);assert.ok(x);assert.match(x.label,new RegExp(c.wakaAuthor));assert.ok(x.note.includes(c.lines[0]));
   assert.match(decodeURIComponent(x.search),new RegExp("百人一首 "+c.wakaNumber+"番 "+c.wakaAuthor));
   assert.equal(new URL(x.reference).hostname,"ja.wikisource.org");
   assert.equal(lookupForSpeech("private arbitrary text",e.meta),null);
  });
 }
 assert.equal(lookupForSpeech(CHAINS.find(c=>c.kind==="waka"&&!c.wakaNumber).lines[0],{kind:"poem_created",poemKind:"tanka"}),null);
 const events=[];const s=createSpeaker(()=>.04,null,{onEmit:(text,meta)=>events.push({text,meta})});
 for(const text of CHAINS[0].lines)assert.equal(s.next(),text);
 assert.ok(events.every(e=>lookupForSpeech(e.text,e.meta)?.label==="百人一首 9番・小野小町"));
 assert.equal(events.filter(e=>e.meta.kind==="waka_quote").length,1);
});


test("M28 annual selection reduces elapsed bias, honors dates and rotates entities",()=>{
 for(const year of [2026,2024]){
  let at;const p=DailyTopic.create({clock:()=>at}),counts={},seen=[];
  for(let i=0;i<(year===2024?366:365);i++){
   at=new Date(year,0,i+1,12);const q=p.next(),m=q.meta;
   counts[m.dailyForm]=(counts[m.dailyForm]||0)+1;
   const exact=DailyTopic.TOPICS.some(t=>t.year<year&&t.month===at.getMonth()+1&&t.date===at.getDate());
   if(exact)assert.ok(["birthday","anniversary"].includes(m.dailyForm));
   if(["elapsed","fish","animal","cat","waka"].includes(m.dailyForm))assert.ok(!seen.slice(-10).includes(m.dailyEntity),m.dailyEntity);
   seen.push(m.dailyEntity);
  }
  assert.ok(counts.elapsed<=90,JSON.stringify(counts));
  for(const form of ["word","waka","fish","animal","cat","calendar"])assert.ok(counts[form]>0,form);
  console.log("M28 annual",year,counts);
 }
});
test("M28 first extra opportunity and daily waka quote use existing lookup",()=>{
 const at=new Date(2026,11,16,12),p=DailyTopic.create({clock:()=>at,random:()=>0});
 assert.ok(p.next());assert.equal(p.extra(),null);assert.equal(p.extra().meta.dailyTopicId,"tea");
 const c=CHAINS.find(x=>x.wakaNumber===9),q={text:"今日の一首。",meta:{kind:"daily_topic",dailyForm:"waka",dailyTopicId:"waka-9"}};
 const m=createMemory({clock:()=>at.getTime()});
 const s=createSpeaker(()=>.5,m,{dailyTopic:{next:()=>q}});
 assert.equal(s.next(),c.lines[0]);
 const e=m.snapshot().events.at(-1);assert.equal(e.meta.kind,"waka_quote");assert.equal(e.meta.dailyOrigin,true);assert.equal(e.meta.dailyTopicId,"waka-9");
 assert.match(require("../cat.js").lookupForSpeech(e.text,e.meta).label,/9番/);
 for(const line of c.lines.slice(1))assert.equal(s.next(),line);
});
test("M39 anecdote supplements applied except two holds; collection links labelled",()=>{
 const supplement=require("../data/anecdotes/supplement.json");
 const byId=new Map(ANECDOTES.map(a=>[a.id,a]));
 let applied=0;
 for(const item of supplement){
  const a=byId.get(item.id);assert.ok(a,item.id);
  if(item.status==="verified"){
   applied++;assert.equal(a.source,item.proposed_source);assert.equal(a.url,item.proposed_url);
   assert.equal(a.review,"source-linked");
   assert.equal(a.urlScope==="collection",item.url_scope==="collection",item.id);
  }else{
   assert.equal(a.url,"",item.id);assert.equal(a.review,"bibliographic-review-pending",item.id);
  }
 }
 assert.equal(applied,37);
 assert.deepEqual(ANECDOTES.filter(a=>a.review!=="source-linked").map(a=>a.id),["hanshan","tsuru"]);
 // Pre-existing whole-collection links are labelled too, matching the
 // inventory scope for every anecdote.
 const inventory=require("../data/anecdotes/inventory.json");
 for(const item of inventory){
  const a=byId.get(item.id),supItem=supplement.find(x=>x.id===item.id);
  const scope=supItem?.status==="verified"?supItem.url_scope:item.url_scope;
  assert.equal(a.urlScope==="collection",scope==="collection"||scope==="catalogue",item.id);
 }
 const collection=ANECDOTES.find(a=>a.urlScope==="collection");
 const info=lookupForSpeech(collection.text,{kind:"anecdote",anecdoteId:collection.id});
 assert.match(info.referenceLabel,/収録全体/);assert.match(info.note,/収録全体/);
});
test("M38 extra slots disperse across categories and rotate within them",()=>{
 // Seed stored extra history: word used most recently, then living, cat,
 // waka oldest. The next extra must be waka, not the word (old policy).
 let now=new Date(2026,11,19,12).getTime();
 const day=DailyTopic.civil(now).day;
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const p=DailyTopic.create({storage,clock:()=>now,random:()=>0});
 const primary=p.next();assert.ok(primary);
 map.set(DailyTopic.EXTRA_KEY,JSON.stringify({version:1,history:[
  {day:day-4,ids:["waka-1"]},{day:day-3,ids:["cat-0"]},
  {day:day-2,ids:["fish-0"]},{day:day-1,ids:["daily-word"]}]}));
 assert.equal(p.extra(),null);
 const q=p.extra();assert.equal(q.meta.dailyForm,"waka");assert.notEqual(q.meta.dailyTopicId,"waka-1");
 // Within-category rotation: after waka-1..3 the next waka differs from all.
 const forms=[];
 for(let d=1;d<=8;d++){
  now=new Date(2026,11,19+d,12).getTime();
  const r=DailyTopic.create({storage,clock:()=>now,random:()=>0});
  if(!r.next())continue;
  r.extra();const e=r.extra();if(e)forms.push(e.meta.dailyForm);
 }
 assert.ok(new Set(forms).size>=3,forms.join(","));
});
test("M38 dispersion rotates within a day and ignores future history",()=>{
 const now=new Date(2026,11,19,12).getTime(),day=DailyTopic.civil(now).day;
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const p=DailyTopic.create({storage,clock:()=>now,random:()=>0});
 assert.ok(p.next());
 // A future-dated extra row (clock rollback) must not steer selection.
 map.set(DailyTopic.EXTRA_KEY,JSON.stringify({version:1,history:[{day:day+30,ids:["waka-1","cat-0","fish-0"]}]}));
 const groups=[];
 for(let j=0;j<DailyTopic.EXTRA_LIMIT;j++){
  for(let i=1;i<(j===0?DailyTopic.FIRST_EXTRA_GAP:DailyTopic.EXTRA_GAP);i++)assert.equal(p.extra(),null);
  const q=p.extra();assert.ok(q);
  groups.push(["fish","animal"].includes(q.meta.dailyForm)?"living":q.meta.dailyForm);
 }
 // Primary was the word, so word is unavailable as an extra; the first
 // three extras cover living/cat/waka and the fourth returns to the
 // longest-unused of those.
 assert.equal(new Set(groups.slice(0,3)).size,3,groups.join(","));
 assert.equal(groups[3],groups[0],groups.join(","));
});
test("M28 short visit daily extra frequency under fixed seeds",()=>{
 let hits=0;
 const at=new Date(2026,11,19,12).getTime();
 for(let i=0;i<1000;i++){
  let seed=12222026+i;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const memory=createMemory({clock:()=>at}),dailyTopic=DailyTopic.create({clock:()=>at,random});
  const speaker=createSpeaker(random,memory,{clock:()=>at,dailyTopic});
  for(let j=0;j<5;j++)speaker.next();
  if(memory.snapshot().events.filter(e=>e.meta.kind==="daily_topic"||e.meta.dailyOrigin).length>1)hits++;
 }
 console.log("M28 extra frequency",hits);assert.ok(hits>=250&&hits<=400,hits);
});


test("M29 authored daily reactions distinguish facts from cat opinions",()=>{
 const date=new Date(2026,11,19,12),q=DailyTopic.select(date);assert.equal(q.meta.dailyForm,"word");
 assert.match(q.text,/知足/);const line=DailyTopic.reaction(q.text,q.meta,"immediate");assert.equal(line,"おやつについては難しいな。");
 assert.equal(DailyTopic.reaction("unrelated",q.meta,"immediate"),null);
 const meta={...q.meta,kind:"daily_echo",timing:"immediate",originalTurn:1};
 const detail=lookupForSpeech(line,meta);assert.equal(detail.voice,"猫の感想");assert.ok(detail.note.includes(q.text));assert.equal(lookupForSpeech("unrelated",meta),null);
});
test("M30 echoes only actual recorded sources, once per source and within timing bounds",()=>{
 let now=new Date(2026,11,19,12).getTime();const q=DailyTopic.select(now),m=createMemory({clock:()=>now});
 assert.equal(m.dailyEcho(()=>0),null);
 const original=m.record(q.text,q.meta);
 const immediate=m.dailyEcho(()=>0);assert.equal(immediate.meta.timing,"immediate");assert.equal(immediate.meta.originalTurn,original.meta.spokenTurn);
 m.record(immediate.text,immediate.meta);m.record("別の話。");m.record("もうひとつ。");
 assert.equal(m.dailyEcho(()=>0),null);
 const n=createMemory({clock:()=>now});n.record(q.text,q.meta);n.record("普通の話。");n.record("また別の話。");
 const later=n.dailyEcho(()=>0);assert.equal(later.meta.timing,"later");assert.match(later.text,/さっき/);
 now+=16*60000;assert.equal(n.dailyEcho(()=>0),null);
});
test("M30 yesterday survives reload, skips absent and rolled-back dates, never claims unspoken topics",()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 let now=new Date(2026,11,19,12).getTime();const q=DailyTopic.select(now),old=createMemory({storage,clock:()=>now});
 old.record(q.text,q.meta);
 let same=createMemory({storage,clock:()=>now});assert.equal(same.dailyEcho(()=>0),null);
 now=new Date(2026,11,20,12).getTime();const next=createMemory({storage,clock:()=>now});
 next.record("今日の話。");next.record("別の話。");
 const v=next.dailyEcho(()=>0);assert.equal(v.meta.timing,"yesterday");assert.match(v.text,/昨日、/);
 next.record(v.text,v.meta);assert.equal(next.dailyEcho(()=>0),null);
 const again=createMemory({storage,clock:()=>now});again.record("こんにちは");again.record("ふむ");assert.equal(again.dailyEcho(()=>0),null);
 now=new Date(2026,11,19,11).getTime();assert.equal(again.dailyEcho(()=>0),null);
 now=new Date(2026,11,22,12).getTime();const late=createMemory({storage,clock:()=>now});late.record("こんにちは");late.record("ふむ");assert.equal(late.dailyEcho(()=>0),null);
});
test("M30 speaker prioritizes the current-day greeting and required waka chain",()=>{
 const at=new Date(2026,11,19,12).getTime(),q=DailyTopic.select(at),events=[];
 const memory=createMemory({clock:()=>at});let first=true;
 const s=createSpeaker(()=>0,memory,{clock:()=>at,dailyTopic:{next:()=>{if(!first)return null;first=false;return q;},extra:()=>null},onEmit:(text,meta)=>events.push({text,meta})});
 assert.equal(s.next(),q.text);assert.notEqual(s.next("long"),DailyTopic.reaction(q.text,q.meta,"immediate"));assert.equal(events.filter(e=>e.meta.kind==="daily_echo").length,0);
});
test("M31 source catalog is complete and new poems are daily-eligible and searchable",()=>{
 const rows=require("../waka-catalog.js"),poems=require("../cat.js").WAKA_CHAINS;
 assert.equal(rows.length,100);assert.ok(rows.every((r,i)=>r.number===i+1&&r.author&&r.ku.length===5));
 for(const r of rows){const c=poems.find(x=>x.wakaNumber===r.number);
  if(c.sourceCatalog){assert.equal(c.lines[0],r.ku.join(" "));assert.equal(c.wakaAuthor,r.author);const x=lookupForSpeech(c.lines[0],{kind:"waka_quote",wakaNumber:r.number,wakaPart:0});assert.ok(x.credit);assert.match(x.source,/CC BY 4.0/);}
 }
 const q=DailyTopic.variedCandidates(new Date(2026,11,19,12)).find(x=>x.meta.dailyTopicId==="waka-100");
 assert.ok(q);const s=createSpeaker(()=>.5,null,{dailyTopic:{next:()=>q}});assert.equal(s.next(),poems.find(x=>x.wakaNumber===100).lines[0]);
});


test("M30 rest dream and night butterfly echo require actual records, not selected candidates",()=>{
 let now=new Date(2026,11,19,18).getTime();const m=createMemory({clock:()=>now});
 const fish=DailyTopic.variedCandidates(now).find(q=>q.meta.dailyForm==="fish");
 assert.equal(m.dailyDream(()=>0),null);assert.equal(m.dailyEcho(()=>0),null);
 m.record(fish.text,fish.meta);const d=m.dailyDream(()=>0);assert.equal(d.meta.kind,"rest_dream");assert.match(d.text,/……鯵……。|…….+……。/);
 m.record(d.text,d.meta);assert.equal(m.dailyDream(()=>0),null);assert.equal(m.dailyEcho(()=>0),null);
 m.noteEnvironment("leaf");now+=60000;assert.equal(m.dailyEcho(()=>0),null);
 m.noteEnvironment("butterfly");assert.equal(m.dailyEcho(()=>0),null);now+=60000;
 const v=m.dailyEcho(()=>0);assert.equal(v.meta.kind,"world_echo");assert.match(v.text,/今日来た蝶/);
 const before=m.snapshot().totalTaps;m.record(v.text,v.meta);assert.equal(m.snapshot().totalTaps,before+1);assert.equal(m.dailyEcho(()=>0),null);
});

test("M32 speech cues are bounded, selective and leave literary chains and gestures alone",()=>{
 const cue=BODY_M6.chooseSpeechCue;
 const q={text:"今日はどうしようかな。",meta:{kind:"ordinary"}};
 assert.equal(cue(q,()=>0),"lean-left");
 assert.equal(cue(q,()=>.99),null);
 assert.equal(cue({...q,resting:true},()=>0),null);
 assert.equal(cue({...q,near:true},()=>0),null);
 assert.equal(cue({...q,gesture:"head"},()=>0),null);
 assert.equal(cue({...q,meta:{kind:"waka"}},()=>0),null);
 assert.equal(cue({text:"眠いね。",meta:{kind:"ordinary"}},()=>0),"breath");
 assert.equal(cue({text:"今日の言葉。",meta:{kind:"daily_topic",dailyForm:"word"}},()=>0),"ear-left");
 assert.equal(cue({text:"今日の言葉。",meta:{kind:"daily_echo"}},()=>0),"twitch");
 assert.equal(cue({text:"いいね。",meta:{kind:"ordinary"},mood:"quiet"},()=>.1),null);
 assert.equal(BODY_M6.choosePart({trigger:"idle"},()=>.12),"breath");
});
test("M33 seasonal weights are normalized and favor seasonal objects without excluding any",()=>{
 const {SEASON_WEIGHTS,seasonAt}=require("../environment.js");
 for(const weights of Object.values(SEASON_WEIGHTS)){assert.equal(weights.length,8);assert.equal(weights.reduce((a,b)=>a+b,0),100);assert.ok(weights.every(n=>n>0));}
 for(const [month,season] of [[0,"winter"],[3,"spring"],[6,"summer"],[9,"autumn"]])assert.equal(seasonAt(new Date(2026,month,15)),season);
 assert.ok(SEASON_WEIGHTS.spring[1]>SEASON_WEIGHTS.winter[1]);
 assert.ok(SEASON_WEIGHTS.autumn[2]>SEASON_WEIGHTS.spring[2]);
 assert.ok(SEASON_WEIGHTS.winter[4]>SEASON_WEIGHTS.summer[4]);
});
test("M33 early idle boost is limited to first awake, unseen appearance",()=>{
 const {idleChance}=require("../environment.js");
 const base={earlyIdle:true,elapsed:45000};
 assert.equal(idleChance(base),.14);
 for(const extra of [{elapsed:19999},{elapsed:180001},{resting:true},{seen:true},{earlyIdle:false}])assert.equal(idleChance({...base,...extra}),.045);
 let now=new Date(2026,11,19).getTime(),roll=.1;
 const e=createEnvironment({clock:()=>now,random:()=>roll,earlyIdle:true,seasonal:true});
 now+=45000;const a=e.spawn({idle:true});assert.ok(a);assert.equal(e.presented(a.event.id),true);
 now=a.event.until+50000;assert.equal(e.spawn({idle:true}),null);
});
test("M33 afterthought requires actual presentation, departure and a bounded fresh window",()=>{
 let now=1000;const e=createEnvironment({clock:()=>now,random:()=>0,earlyIdle:true});
 const a=e.spawn();assert.equal(e.discard(a.event.id),true);now=a.event.until+15000;assert.equal(e.afterthought(),null);
 now+=50000;const b=e.spawn();assert.ok(b);assert.equal(e.presented(b.event.id+1),false);assert.equal(e.presented(b.event.id),true);assert.equal(e.presented(b.event.id),false);
 assert.equal(e.afterthought(),null);now+=1000;assert.ok(e.interact(b.event.id));now+=7999;assert.equal(e.afterthought(),null);now++;
 assert.equal(e.afterthought({fresh:()=>false}),null);const q=e.afterthought();assert.equal(q.meta.kind,"world_afterthought");assert.equal(q.meta.object,b.event.kind);assert.equal(e.afterthought(),null);
 now+=150000;const c=e.spawn();assert.ok(e.presented(c.event.id));now=c.event.until+120001;assert.equal(e.afterthought(),null);
});

const {createRelationshipSpeaker}=require("../cat.js");
test("M34 first acquaintance and return are grounded and only marked by emitted speech",()=>{
 let now=new Date(2026,11,1,12).getTime();const map=new Map(),storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
 let m=createMetaMemory({storage,clock:()=>now}),r=()=>createRelationshipSpeaker(m,{random:()=>0});
 assert.equal(r().next(),null);m.touch();assert.equal(r().next(),null);m.touch();
 const first=r().next();assert.equal(first.text,"……どちらさま。");assert.equal(m.snapshot().relationshipDay,null);
 m.speech(first.text,first.meta);m=createMetaMemory({storage,clock:()=>now});assert.equal(r().next(),null);
 now+=86400000;m.touch();const again=r().next();assert.equal(again.text,"また来たね。");m.speech(again.text,again.meta);
 now+=8*86400000;m.touch();assert.equal(r().next().text,"……おかえり。");
});
test("M34 past region, opened waka and poems require actual evidence, not a mere quote",()=>{
 let now=new Date(2026,11,1,12).getTime();const m=createMetaMemory({clock:()=>now});
 const r=()=>createRelationshipSpeaker(m,{random:()=>0});
 for(let i=0;i<3;i++){for(let j=0;j<4;j++)m.touch({region:"head"});if(i===0){m.speech("句",{kind:"poem_created",poemKind:"haiku"});m.speech("引用",{kind:"waka_quote",wakaNumber:9});m.lookup("search","百人一首 9番・小野小町",9);}now+=86400000;}
 m.touch();
 assert.equal(r().next({fresh:t=>t.includes("よく触る")}).meta.region,"head");
 assert.equal(r().next({fresh:t=>t.includes("歌や句")}).meta.type,"poem");
 assert.equal(r().next({fresh:t=>t.includes("歌を調べた")}),null);
 m.lookup("lookup","百人一首 9番・小野小町",9);now+=86400000;m.touch();
 const q=r().next({fresh:t=>t.includes("歌を調べた")});assert.equal(q.meta.wakaNumber,9);
 assert.match(require("../cat.js").lookupForSpeech(q.text,q.meta).label,/9番/);
 now-=5*86400000;m.touch();assert.equal(r().next({fresh:t=>t.includes("歌を調べた")}),null);
});
test("M34 first daily topic wins, then a relationship line is eligible without interrupting a chain",()=>{
 const events=[],q={text:"また来たね。",meta:{kind:"relationship",day:1,type:"return"}};
 let first=true;const s=createSpeaker(()=>.99,{mood:()=>"normal",record:(text,meta)=>events.push({text,meta}),reflect:()=>null},{dailyTopic:{next:()=>first?(first=false,{text:"今日の言葉。",meta:{kind:"daily_topic",dailyForm:"word"}}):null},relationship:{next:()=>q}});
 assert.equal(s.next(),"今日の言葉。");assert.equal(s.next(),q.text);
});

require("../evaluation/daily-feed/snapshot.test.cjs");

require("../evaluation/experience/audit.test.cjs");
