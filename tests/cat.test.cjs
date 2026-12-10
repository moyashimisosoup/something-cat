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
