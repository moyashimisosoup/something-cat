const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const R=require("../reading.js"),DATA=require("../reading-data.js"),cat=require("../cat.js");
const data={grades:DATA.grades,words:R.parse(DATA.words)};
const kana=t=>R.layout(t,"kana",data)[0].text;
const rubies=(t,id)=>R.layout(t,id,data).filter(p=>p.ruby).map(p=>p.text+"/"+p.ruby);

test("grade tables hold the taught kanji once each",()=>{
 assert.deepEqual(DATA.grades.map(s=>[...s].length),[80,160,200,202,193,191,1110]);
 assert.equal(new Set(DATA.grades.join("")).size,2136);
});
test("furigana appears only above kanji not yet learned",()=>{
 assert.deepEqual(rubies("昨日、宇宙を見た。","off"),[]);
 assert.ok(rubies("昨日、宇宙を見た。","g1").includes("宇宙/うちゅう"));
 assert.ok(!rubies("昨日、宇宙を見た。","g1").some(x=>x.startsWith("見/")));
 assert.deepEqual(rubies("昨日、宇宙を見た。","g6"),[]);
 assert.deepEqual(rubies("昨日、宇宙を見た。","joyo"),[]);
});
test("Hangul is not mistaken for kanji",()=>{
 assert.equal(R.isHan.test("안녕하세요"),false);
 assert.equal(kana("さっき言った「안녕.」は"),"さっき いった「안녕.」は");
});
test("numbers read with their counters",()=>{
 assert.equal(kana("12月1日"),"12がつついたち");
 assert.equal(kana("1日"),"1にち");
 assert.equal(kana("3匹と10匹"),"3びきと10ぴき");
 assert.equal(kana("2割5分"),"2わり5ぶ");
 assert.match(kana("5分後に、また来てね。"),/^5ふんごに、また ?きてね。$/);
});
test("drawing never changes the line itself",()=>{
 const lines=[...cat.CAT_MURMURS,...cat.WORDS,...cat.ANECDOTES.map(a=>a.text),...cat.WAKA_CHAINS.flatMap(c=>c.lines),...cat.MOOD_PROFILES.flatMap(m=>m.lines||[])];
 for(const t of lines)for(const id of ["g1","joyo"])assert.equal(R.layout(t,id,data).map(p=>p.text).join(""),t);
});
test("fish are read as the cat itself reads them",()=>{
 const wrong=cat.FISH.filter(f=>R.isHan.test(f.name)&&kana(f.name).replace(/ /g,"")!==R.hira(f.reading)).map(f=>f.name+":"+kana(f.name)+"/"+f.reading);
 assert.deepEqual(wrong,[]);
});
test("Japanese lines leave no kanji without a reading",()=>{
 const lines=[...cat.CAT_MURMURS,...cat.WORDS.filter(w=>!cat.FOREIGN_WORDS.includes(w)),...cat.ANECDOTES.map(a=>a.text),...cat.WAKA_CHAINS.flatMap(c=>c.lines),...cat.GROUPS.flatMap(g=>g.slots.flat())];
 const bare=[...new Set(lines.filter(t=>R.isHan.test(kana(t))))];
 // These have no single settled reading, so they stay bare on purpose.
 assert.deepEqual(bare.sort(),["羚","麋鹿","羯羊","飛鼠","狐蝠","盲蛇","胡荽","山椒粉"].sort());
});
test("the setting is remembered, and the dictionary loads only when wanted",async()=>{
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 let loads=0;const load=()=>{loads++;return Promise.resolve(DATA);},changes=[];
 const a=R.create({storage,load,onChange:(id,ok)=>changes.push([id,ok])});
 assert.equal(await a.ready(),false);assert.equal(loads,0);
 assert.deepEqual(a.layout("宇宙"),[{text:"宇宙",ruby:null}]);
 await a.set("g1");assert.equal(loads,1);assert.equal(a.layout("宇宙")[0].ruby,"うちゅう");
 const b=R.create({storage,load});assert.equal(b.mode,"g1");
 await a.set("off");assert.equal(m.size,0);assert.deepEqual(changes,[["g1",true],["off",true]]);
 const broken=R.create({storage,load:()=>Promise.reject(new Error("offline"))});
 assert.equal(await broken.set("kana"),false);assert.equal(broken.layout("宇宙")[0].text,"宇宙");
});

function dom(){
 const element=tag=>{let own="",kids=[];const classes=new Set();return {tag,dataset:{},style:{setProperty(){}},
  classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c)},
  get textContent(){return kids.length?kids.map(k=>k.textContent).join(""):own;},set textContent(v){own=v;kids=[];},
  get children(){return kids;},replaceChildren(...n){own="";kids=n;},appendChild(n){kids.push(n);},
  ownerDocument:{createElement:element},cloneNode:()=>({removeAttribute(){},setAttribute(){},classList:{add(){},remove(){}},remove(){}}),offsetWidth:0};};
 return element("p");
}
function present({reduced=false,mode="g1"}={}){
 const speech=dom(),jobs=new Map(),said=[];let id=0;
 const presenter=cat.createSpeechPresenter(speech,{appendChild(){}},{schedule:(f,ms)=>{jobs.set(++id,{f,ms});return id;},cancel:i=>jobs.delete(i),reduced:()=>reduced,announce:t=>said.push(t),layout:t=>R.layout(t,mode,data)});
 return {speech,presenter,said,step(){const [i,j]=[...jobs].at(-1);jobs.delete(i);j.f();}};
}
test("a reading shows once its whole word has been typed",()=>{
 const {speech,step,presenter,said}=present();presenter.show("宇宙だ");
 const ruby=speech.children[0],rt=ruby.children.at(-1);
 assert.equal(ruby.tag,"ruby");assert.equal(rt.dataset.ruby,"うちゅう");
 assert.ok(rt.classList.contains("speech-unrevealed"));step();
 assert.ok(!rt.classList.contains("speech-unrevealed"));
 assert.equal(speech.textContent,"宇宙だ");assert.deepEqual(said,["宇宙だ"]);
});
test("kana drawing keeps the original line for memory and screen readers",()=>{
 const {speech,presenter,said}=present({mode:"kana"});presenter.show("宇宙だ");
 assert.equal(speech.textContent,"うちゅうだ");assert.equal(presenter.current,"宇宙だ");assert.deepEqual(said,["宇宙だ"]);
});
test("reduced motion still gets furigana, all at once",()=>{
 const {speech,presenter}=present({reduced:true});presenter.show("宇宙だ");
 assert.equal(speech.children[0].children.at(-1).dataset.ruby,"うちゅう");
 assert.ok(speech.children[0].children.every(n=>!n.classList.contains("speech-unrevealed")));
});
test("the page offers every mode and publishes both files",()=>{
 const root=path.join(__dirname,"..");
 assert.match(fs.readFileSync(path.join(root,"index.html"),"utf8"),/<script src="reading\.js" defer><\/script>\s*<script src="cat\.js"/);
 assert.match(fs.readFileSync(path.join(root,"scripts/stage-site.sh"),"utf8"),/reading\.js reading-data\.js/);
 assert.deepEqual(R.MODES.map(m=>m.id),["off","kana","g1","g2","g3","g4","g5","g6","joyo"]);
});
