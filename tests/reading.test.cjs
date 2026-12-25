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
 assert.equal(kana("またたびの実は、30センチ四方"),"またたびのみは、30せんち しほう");assert.equal(kana("669平方キロ"),"669へいほうきろ");
 assert.equal(kana("2.1万本、150万匹、3億匹"),"2.1まんぼん、150まんびき、3おくひき");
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
 const presenter=cat.createSpeechPresenter(speech,{appendChild(){}},{schedule:(f,ms)=>{jobs.set(++id,{f,ms});return id;},cancel:i=>jobs.delete(i),reduced:()=>reduced,announce:t=>said.push(t),layout:(t,options)=>R.layout(t,mode,data,options)});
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
 const stage=fs.readFileSync(path.join(root,"scripts/stage-site.sh"),"utf8"),app=JSON.parse(fs.readFileSync(path.join(root,"manifest.webmanifest"),"utf8")),page=fs.readFileSync(path.join(root,"index.html"),"utf8");
 for(const f of [...app.icons.map(x=>x.src),"assets/icon-32.png","assets/icon-180.png"]){assert.ok(stage.includes(f),f);const b=fs.readFileSync(path.join(root,f)),size=Number(f.match(/(\d+)\.png$/)[1]);assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[size,size]);}
 for(const f of ["assets/icon-32.png","assets/icon-180.png"])assert.ok(page.includes(f),f);
 assert.deepEqual(R.MODES.map(m=>m.id),["off","kana","g1","g2","g3","g4","g5","g6","joyo"]);
});
test("a hundred-poets line breaks between its five phrases, in every mode",()=>{
 for(const mode of ["off","kana","g1","joyo"])for(const c of cat.WAKA_CHAINS)for(const reduced of [false,true]){
  const {speech,presenter}=present({mode,reduced});presenter.show(c.lines[0]);
  const phrases=speech.children.filter(n=>n.className==="phrase"),gaps=speech.children.filter(n=>n.className!=="phrase");
  assert.equal(phrases.length,5,mode+" "+c.wakaNumber);assert.equal(gaps.length,4);
  assert.ok(gaps.every(n=>n.textContent===" "));assert.ok(phrases.every(n=>!n.textContent.includes(" ")));
  if(mode!=="kana")assert.equal(speech.textContent,c.lines[0]);
 }
 const {speech,presenter}=present({mode:"g1"});presenter.show("宇宙だ");assert.ok(speech.children.every(n=>n.className!=="phrase"));
});
test("the cat's own tanka also breaks after its third phrase; a haiku stays as it was",()=>{
 const poem="白い壁　小さな影が　ここにいる　空の向こうへ　ただ忘れない";
 for(const mode of ["off","kana","g1"])for(const reduced of [false,true]){
  const {speech,presenter}=present({mode,reduced});presenter.show(poem);
  const kids=speech.children;assert.equal(kids.filter(n=>n.className==="phrase").length,5,mode);
  assert.deepEqual(kids.map((n,i)=>n.classList.contains("verse-break")?i:-1).filter(i=>i>=0),[5]);
  assert.equal(presenter.current,poem);if(mode!=="kana")assert.equal(speech.textContent,poem);
 }
 const {speech,presenter}=present({mode:"g1"});presenter.show("白い壁　小さな影が　ここにいる");assert.ok(speech.children.every(n=>n.className!=="phrase"));
});
test("primary-school furigana keeps lines five times as long; other modes do not",()=>{
 const pace=id=>R.create({storage:{getItem:()=>id,setItem(){},removeItem(){}},load:()=>Promise.resolve({grades:[],words:""})}).pace;
 for(const id of ["kana","g1","g2","g3","g4","g5","g6"])assert.equal(pace(id),5);
 for(const id of ["off","joyo"])assert.equal(pace(id),1);
 const last=pace=>{const speech=dom(),jobs=[];const p=cat.createSpeechPresenter(speech,{appendChild(){}},{schedule:(f,ms)=>{jobs.push(ms);return jobs.length;},cancel(){},reduced:()=>true,pace:()=>pace});p.show("にゃあ、と言う。");return jobs.at(-1);};
 assert.equal(last(5),last(1)*5);
});
test("the lookup button is in hiragana where its kanji is not read yet",()=>{
 const plain=id=>R.create({storage:{getItem:()=>id},load:()=>Promise.resolve({grades:[],words:""})}).plainLabels;
 assert.deepEqual(R.MODES.map(m=>m.id).filter(plain),["kana","g1","g2"]);
});
test("a fish that spills over says so once, and its reading shrinks to fit",()=>{
 for(const f of cat.FISH){const parts=R.layout(f.name,"g1",data),fit=cat.rubyFit(parts);assert.ok(fit>0&&fit<=1);
  for(const p of parts)if(p.ruby)assert.ok([...p.ruby].length*.52*fit<=[...p.text].length+1e-9,f.name);}
 const show=wide=>{const speech=dom(),jobs=[],css={};let spilled=0;speech.clientWidth=370;speech.scrollWidth=wide;speech.style.setProperty=(k,v)=>{css[k]=v;};
  const p=cat.createSpeechPresenter(speech,{appendChild(){}},{schedule:(f,ms)=>{jobs.push({f,ms});return jobs.length;},cancel(){},reduced:()=>false,layout:t=>R.layout(t,"g1",data),overflow:()=>spilled++});
  p.show("鰯");const before=css["--ruby-fit"];jobs.filter(j=>j.ms===1300).forEach(j=>j.f());return {spilled,before,after:css["--ruby-fit"]};};
 assert.deepEqual(show(370),{spilled:0,before:"1",after:"1"});
 const wide=show(560);assert.equal(wide.spilled,1);assert.equal(wide.before,"1");assert.ok(Number(wide.after)<1);
});
