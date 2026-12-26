"use strict";
// M26a: original Japanese factual descriptions with source links; no runtime network.
(function(root,factory){
 const api=factory();
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 else root.CAT_DAILY=api;
})(typeof globalThis!=="undefined"?globalThis:this,()=>{
 const KEY="something-cat.daily-topic.v1",EXTRA_KEY="something-cat.daily-extra.v1",DAY=86400000;
 const LOOKUP_DATA=(typeof module!=="undefined"&&module.exports)?require("./lookup-data.js"):(typeof globalThis!=="undefined"?globalThis.CAT_LOOKUP_DATA:null);
 // Knowledge-network trial (docs/KNOWLEDGE_DISPLAY.md): candidate trivia /
 // fish stories / philosophers join the extra slots as a fifth, deliberately
 // rare category. Absent data means an empty pool (rollback by removing the
 // script tag), and hold items are excluded at build time.
 const KNOWLEDGE=(typeof module!=="undefined"&&module.exports)?(()=>{try{return require("./knowledge-data.js");}catch{return null;}})():(typeof globalThis!=="undefined"?globalThis.CAT_KNOWLEDGE_DATA:null);
 const KNOWLEDGE_ITEMS=KNOWLEDGE?.items||[];
 const KNOWLEDGE_RELATED=KNOWLEDGE?.related||{};
 // Candidate pool adopted 2026-12-20; only dates from 2026-12-21 use it so
 // past dates keep their established selection.
 const CANDIDATE_FROM=Date.UTC(2026,11,21)/DAY;
 const CAND=LOOKUP_DATA?.candidates||{words:[],organisms:[],calendar:[]};
 const EXTRA_LIMIT=6,EXTRA_GAP=3,EXTRA_CHANCE=.40,FIRST_EXTRA_GAP=2,FIRST_EXTRA_CHANCE=.50;
 const DAILY_WORDS=Object.freeze(["余白","静寂","花鳥風月","木漏れ日","温故知新","知足","無常","小春日和","風雅","徒然","一期一会","月白","山紫水明","薄明","微睡み","逍遥","日和","余韻","閑寂","凪","朧","清風","風待ち","遠景","心地","水鏡","暁","風音","小夜","空蝉","灯火"]);
 const FISH=["鯵","鰯","鰹","鮭","鯛","鯖","鰤","鱈","鮎","鰈","平目","秋刀魚","鱒","鰆","鱸","鱧"];
 const ANIMALS=["カピバラ","ラッコ","ペンギン","ハリネズミ","カワセミ","カモノハシ","ツバメ","フクロウ","ヤマネ","モモンガ","ハクセキレイ","カワウソ"];
 const CAT_LINES=["今日の予定は、まだ白紙。","今日のおすすめ。日なたでひと休み。","今日の研究課題は、箱の広さと居心地。","今日の目標は、よく眠ること。","今日の気になるもの。紙の端。","今日の献立は、想像の中では魚。","今日の議題は、枕の位置。","今日の発見。余白は落ち着く。","今日の楽しみは、昼寝の続き。","今日は、月のことでも考えよう。","今日の係は、窓辺の見張り。","今日のおすすめは、読書の途中で休むこと。","今日の仕事。……未定。","今日の計画は、計画を立てない。","今日は、丸いものを一つ褒めたい。","今日の希望は、大きな箱。"];
 const WAKA=Array.from({length:100},(_,i)=>i+1);
 const EXTRA_IDS=new Set(["calendar-date","calendar-year","calendar-nextyear","daily-word",...FISH.map((_,i)=>"fish-"+i),...ANIMALS.map((_,i)=>"animal-"+i),...CAT_LINES.map((_,i)=>"cat-"+i),...WAKA.map(n=>"waka-"+n),...CAND.words.map(x=>x.id),...CAND.organisms.map(x=>x.id),...CAND.calendar.map(x=>x.id),...KNOWLEDGE_ITEMS.map(x=>x.id)]);
 const entity=id=>({hubble_deploy:"hubble",voyager1:"voyager",voyager2:"voyager",apollo_soyuz:"apollo",blue_marble:"apollo"}[id]||id);
 const hash=n=>{n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0;};
 const atIndex=(a,n)=>a.length?a[hash(n)%a.length]:null;
 const item=(id,text,form,c,target=id)=>({text,meta:{kind:"daily_topic",dailyTopicId:id,dailyForm:form,day:c.day,dailyEntity:target}});
 const validId=id=>typeof id==="string"&&(EXTRA_IDS.has(id)||byId.has(id));
 const wordFor=day=>DAILY_WORDS[((day%DAILY_WORDS.length)+DAILY_WORDS.length)%DAILY_WORDS.length];
 // Dates use the calendar date recorded by the source, not an inferred UTC timestamp.
 const rows=[
 ["austen",1775,12,16,"birth","ジェイン・オースティン","ジェイン・オースティンが生まれた","Jane Austen's House: A Timeline of Jane Austen's Life and Works","https://janeaustens.house/jane-austen/timeline/"],
 ["tea",1773,12,16,"event","ボストン茶会事件","ボストン茶会事件が起きた","Library of Congress: The Colonies Move Toward Open Rebellion","https://www.loc.gov/classroom-materials/united-states-history-primary-source-timeline/american-revolution-1763-1783/colonies-rebellion-1773-1774/"],
 ["soseki",1867,2,9,"birth","夏目漱石","夏目漱石が生まれた","国立国会図書館：近代日本人の肖像・夏目漱石","https://www.ndl.go.jp/portrait/datas/307"],
 ["kenji",1896,8,27,"birth","宮沢賢治","宮沢賢治が生まれた","国立国会図書館：近代日本人の肖像・宮沢賢治","https://www.ndl.go.jp/portrait/datas/4318"],
 ["curie",1867,11,7,"birth","マリ・キュリー","マリ・キュリーが生まれた","Marie Curie: About Marie Curie the Scientist","https://www.mariecurie.org.uk/about-us/our-history/marie-curie-the-scientist"],
 ["darwin",1809,2,12,"birth","チャールズ・ダーウィン","チャールズ・ダーウィンが生まれた","Darwin Correspondence Project: Darwin's Timeline","https://www.darwinproject.ac.uk/learning-resources/timeline"],
 ["windows",1985,11,20,"event","Windows 1.0","Windows 1.0が発売された","Centre for Computing History: Microsoft releases Windows 1.0","https://www.computinghistory.org.uk/det/5406/Microsoft-releases-Windows-1.0/"],
 ["wright",1903,12,17,"event","ライト兄弟の飛行","ライト兄弟が動力飛行に成功した","Smithsonian: 1903 Wright Flyer","https://airandspace.si.edu/collection-objects/1903-wrightflyer/nasm_A19610048000"],
 ["apollo",1969,7,20,"event","アポロ11号の月面着陸","アポロ11号の月着陸船が月面に降りた","NASA: Apollo 11 Mission Overview (米国の日付)","https://www.nasa.gov/history/apollo-11-mission-overview/"],
 ["web",1993,4,30,"event","Webソフトウェアの公開","CERNがWebのソフトウェアをパブリックドメインにした","CERN: The birth of the Web","https://home.cern/science/computing/the-birth-of-the-web/"],
 ["mac",1984,1,24,"event","初代Macintosh","初代Macintoshが発表された","Computer History Museum: Apple Timeline","https://computerhistory.org/apple-timeline/"],
 ["sputnik",1957,10,4,"event","スプートニク1号","スプートニク1号が打ち上げられた","NASA: Chronology of Sputnik/Vanguard/Explorer Events","https://www.nasa.gov/history/sputnik/chronology.html"],
 ["hubble",1990,4,24,"event","ハッブル宇宙望遠鏡","ハッブル宇宙望遠鏡が打ち上げられた","NASA: Hubble History Timeline","https://science.nasa.gov/mission/hubble/overview/hubble-timeline/hubble-history-timeline-full-text/"],
 ["voyager1",1977,9,5,"event","ボイジャー1号","ボイジャー1号が打ち上げられた","NASA: Voyager Fast Facts","https://science.nasa.gov/mission/voyager/fast-facts/"],
 ["voyager2",1977,8,20,"event","ボイジャー2号","ボイジャー2号が打ち上げられた","NASA: Voyager Fast Facts","https://science.nasa.gov/mission/voyager/fast-facts/"],
 ["iphone",2007,1,9,"event","初代iPhone","初代iPhoneが発表された","Apple：アップル、iPhoneで携帯電話を再定義","https://www.apple.com/jp/newsroom/2007/01/09Apple-Reinvents-the-Phone-with-iPhone/"],
 ["webb",2021,12,25,"event","ジェイムズ・ウェッブ宇宙望遠鏡","ジェイムズ・ウェッブ宇宙望遠鏡が打ち上げられた","NASA: Webb Launch","https://science.nasa.gov/mission/webb/launch/"],
 ["bennu",2023,9,24,"event","ベンヌの試料帰還","小惑星ベンヌの試料を載せたカプセルが地球に帰還した","NASA: OSIRIS-REx Mission","https://science.nasa.gov/mission/osiris-rex/"],
 ["slim",2024,1,20,"event","SLIMの月面着陸","日本のSLIMが月面に着陸した","JAXA：小型月着陸実証機（SLIM）の月面着陸の結果・成果等（日本標準時）","https://www.jaxa.jp/press/2024/01/20240125-1_j.html"],
 ["akutagawa",1892,3,1,"birth","芥川龍之介","芥川龍之介が生まれた","国立国会図書館：近代日本人の肖像・芥川龍之介","https://www.ndl.go.jp/portrait/datas/224/"],
 ["ogai",1862,2,17,"birth","森鴎外","森鴎外が生まれた","国立国会図書館：近代日本人の肖像・森鴎外","https://www.ndl.go.jp/portrait/datas/342/"],
 ["ichiyo",1872,5,2,"birth","樋口一葉","樋口一葉が生まれた","国立国会図書館：近代日本人の肖像・樋口一葉","https://www.ndl.go.jp/portrait/datas/315/"],
 ["shiki",1867,10,14,"birth","正岡子規","正岡子規が生まれた","国立国会図書館：近代日本人の肖像・正岡子規","https://www.ndl.go.jp/portrait/datas/329/"],
 ["umeko",1864,12,31,"birth","津田梅子","津田梅子が生まれた","国立国会図書館：近代日本人の肖像・津田梅子","https://www.ndl.go.jp/portrait/datas/292/"],
 ["nitobe",1862,9,1,"birth","新渡戸稲造","新渡戸稲造が生まれた","国立国会図書館：近代日本人の肖像・新渡戸稲造","https://www.ndl.go.jp/portrait/datas/311/"],
 ["takuboku",1886,2,20,"birth","石川啄木","石川啄木が生まれた","国立国会図書館：近代日本人の肖像・石川啄木","https://www.ndl.go.jp/portrait/datas/6251/"],
 ["akiko",1878,12,7,"birth","与謝野晶子","与謝野晶子が生まれた","国立国会図書館：近代日本人の肖像・与謝野晶子","https://www.ndl.go.jp/portrait/datas/347/"],
 ["fukuzawa",1835,1,10,"birth","福沢諭吉","福沢諭吉が生まれた","国立国会図書館：近代日本人の肖像・福沢諭吉","https://www.ndl.go.jp/portrait/datas/185/"],
 ["landsat1",1972,7,23,"event","Landsat 1","地球観測衛星Landsat 1が打ち上げられた","NASA: 60 Moments in NASA History","https://www.nasa.gov/specials/timeline/"],
 ["blue_marble",1972,12,7,"event","ブルー・マーブル","アポロ17号の乗組員が地球の写真「ブルー・マーブル」を撮影した","NASA: 60 Moments in NASA History","https://www.nasa.gov/specials/timeline/"],
 ["skylab",1973,5,14,"event","スカイラブ","米国の宇宙ステーション・スカイラブが打ち上げられた","NASA: 60 Moments in NASA History","https://www.nasa.gov/specials/timeline/"],
 ["apollo_soyuz",1975,7,17,"event","アポロ・ソユーズ","アポロとソユーズの宇宙船がドッキングした","NASA: 60 Moments in NASA History","https://www.nasa.gov/specials/timeline/"],
 ["viking1",1976,7,20,"event","バイキング1号","バイキング1号が火星に着陸した","NASA: 60 Moments in NASA History","https://www.nasa.gov/specials/timeline/"],
 ["sts1",1981,4,12,"event","スペースシャトル初飛行","スペースシャトルの初の軌道飛行が始まった","NASA: 60 Moments in NASA History","https://www.nasa.gov/specials/timeline/"],
 ["sally_ride",1983,6,18,"event","サリー・ライド","サリー・ライドが米国の女性として初めて宇宙に飛び立った","NASA: 60 Moments in NASA History","https://www.nasa.gov/specials/timeline/"],
 ["cobe",1989,11,18,"event","COBE","宇宙背景放射を観測するCOBEが打ち上げられた","NASA: 60 Moments in NASA History","https://www.nasa.gov/specials/timeline/"],
 ["hubble_deploy",1990,4,25,"event","ハッブル宇宙望遠鏡の展開","ハッブル宇宙望遠鏡がシャトルから放出された","NASA: 60 Moments in NASA History","https://www.nasa.gov/specials/timeline/"]
 ];
 const TOPICS=Object.freeze(rows.map(([id,year,month,date,kind,label,verb,source,url])=>Object.freeze({id,year,month,date,kind,label,verb,source,url})));
 const byId=new Map(TOPICS.map(x=>[x.id,x]));
 const serial=(y,m,d)=>Date.UTC(y,m-1,d)/DAY;
 function civil(at){
  const d=new Date(at);if(!Number.isFinite(d.getTime()))return null;
  const year=d.getFullYear(),month=d.getMonth()+1,date=d.getDate();
  return {year,month,date,day:serial(year,month,date)};
 }
 function choose(at,recent=[]){
  const c=civil(at);if(!c)return null;
  const eligible=TOPICS.filter(x=>serial(x.year,x.month,x.date)<c.day);
  const exact=eligible.filter(x=>x.month===c.month&&x.date===c.date);
  // Calendar anniversaries outrank the elapsed-day pool. Recent topics are
  // excluded when possible; each topic remains eligible again eventually.
  const bank=exact.length?exact:eligible.filter(x=>x.kind==="event");
  if(!bank.length)return null;
  const fresh=bank.filter(x=>!recent.includes(x.id)),pool=fresh.length?fresh:bank;
  const n=exact.length?c.year:c.day;
  const t=pool[((n%pool.length)+pool.length)%pool.length];
  return describe(t,c,exact.length>0);
 }
 function describe(t,c,anniversary){
  const elapsed=c.day-serial(t.year,t.month,t.date);
  let text;
  if(anniversary){
   const years=c.year-t.year;
   text=t.kind==="birth"?"今日は、"+t.label+"が生まれた日。"+years+"年前だね。":years+"年前の今日、"+t.verb+"んだって。";
  }else{
   text=t.verb+"日から、今日で"+elapsed.toLocaleString("ja-JP")+"日。";
  }
  return {text,meta:{kind:"daily_topic",dailyTopicId:t.id,dailyEntity:entity(t.id),dailyForm:anniversary?(t.kind==="birth"?"birthday":"anniversary"):"elapsed",day:c.day,elapsedDays:elapsed}};
 }
 // The bonus pool is computed from the local civil date, never from network
 // data. Extra anniversaries are preferred; then categories rotate with date.
 function bonusCandidates(at,used=[],recent=[]){
  const c=civil(at);if(!c)return [];
  const eligible=TOPICS.filter(x=>serial(x.year,x.month,x.date)<c.day);
  const exact=eligible.filter(x=>x.month===c.month&&x.date===c.date&&!used.includes(x.id)).map(x=>describe(x,c,true));
  const calendar=(id,text)=>({text,meta:{kind:"daily_topic",dailyTopicId:id,dailyForm:id==="daily-word"?"word":"calendar",day:c.day}});
  const weekday=["日","月","火","水","木","金","土"][new Date(c.day*DAY).getUTCDay()];
  const yearDay=c.day-serial(c.year,1,1)+1;
  const remaining=serial(c.year+1,1,1)-c.day;
  const bank=[
   calendar("daily-word","今日の言葉は「"+wordFor(c.day)+"」。"),
   calendar("calendar-date","今日は"+c.month+"月"+c.date+"日、"+weekday+"曜日。"),
   calendar("calendar-year","今日は今年の"+yearDay+"日目。"),
   calendar("calendar-nextyear",remaining===1?"明日は新しい年だね。":"新しい年まで、今日からあと"+remaining+"日。")
  ];
  const events=eligible.filter(x=>x.kind==="event"&&(x.month!==c.month||x.date!==c.date)&&x.id!==used[0]&&!recent.includes(x.id));
  if(events.length)bank.splice(1,0,describe(events[((c.day%events.length)+events.length)%events.length],c,false));
  const word=bank.shift(),offset=((c.day%bank.length)+bank.length)%bank.length;
  return [...exact,word,...bank.slice(offset),...bank.slice(0,offset)].filter(x=>!used.includes(x.meta.dailyTopicId));
 }
 // M28: daily category selection is deterministic per local day. History only
 // changes the choice within a category; exact anniversaries are exempt.
 // salt: another draw for the same day, so that not everyone hears the same line.
 function variedCandidates(at,used=[],recent=[],salt=0){
  const c=civil(at);if(!c)return [];
  const excluded=new Set(recent.map(entity)),taken=new Set(used.map(entity));
  const available=q=>!taken.has(q.meta.dailyEntity)&&!excluded.has(q.meta.dailyEntity);
  const base=bonusCandidates(at,used,recent);
  const exact=[...base.filter(q=>["birthday","anniversary"].includes(q.meta.dailyForm))];
  const word=item("daily-word","今日の言葉は「"+wordFor(c.day)+"」。","word",c,"word:"+wordFor(c.day));
  const fish=FISH.map((name,i)=>item("fish-"+i,"今日の魚は、"+name+"。","fish",c));
  const animals=ANIMALS.map((name,i)=>item("animal-"+i,"今日の生き物は、"+name+"。","animal",c));
  const cat=CAT_LINES.map((line,i)=>item("cat-"+i,line,"cat",c));
  const waka=WAKA.map(n=>item("waka-"+n,"今日の一首。","waka",c));
  const candOn=c.day>=CANDIDATE_FROM;
  const rotate=(a,n,step)=>{if(!a.length)return a;const o=hash(c.day+step+salt)%a.length;return [...a.slice(o),...a.slice(0,o)].slice(0,n);};
  const candWords=candOn?rotate(CAND.words,8,4243).map(x=>item(x.id,"今日の言葉は「"+x.term+"」。","word_candidate",c,"word:"+x.term)).filter(available):[];
  const candOrgs=candOn?rotate(CAND.organisms,6,8191).map(x=>item(x.id,"今日の生き物は、"+x.name+"。","organism_candidate",c)).filter(available):[];
  const candCalAll=candOn?CAND.calendar.filter(x=>serial(x.year,x.month,x.day)<c.day):[];
  const candCal=candOn?[...candCalAll.filter(x=>x.month===c.month&&x.day===c.date),...rotate(candCalAll.filter(x=>x.kind!=="birth"&&!(x.month===c.month&&x.day===c.date)),8,16381)].map(x=>{
   const ann=x.month===c.month&&x.day===c.date,elapsed=c.day-serial(x.year,x.month,x.day);
   const birth=x.kind==="birth";
   return {text:ann?(birth?"今日は、"+x.label+"が生まれた日。"+(c.year-x.year)+"年前だね。":(c.year-x.year)+"年前の今日、"+x.label+"。"):x.label+"から、今日で"+elapsed.toLocaleString("ja-JP")+"日。",
    meta:{kind:"daily_topic",dailyTopicId:x.id,dailyForm:ann?(birth?"birthday":"anniversary"):"elapsed",day:c.day,elapsedDays:elapsed,dailyEntity:x.id}};
  }).filter(available):[];
  const elapsed=[...TOPICS.filter(t=>t.kind==="event"&&serial(t.year,t.month,t.date)<c.day&&(t.month!==c.month||t.date!==c.date)).map(t=>describe(t,c,false)).filter(available),...candCal.filter(q=>q.meta.dailyForm==="elapsed")];
  const milestones=elapsed.filter(q=>q.meta.elapsedDays%100===0);
  const calendars=base.filter(q=>q.meta.dailyForm==="calendar").filter(q=>!used.includes(q.meta.dailyTopicId));
  const words=[...(!used.includes("daily-word")?[word]:[]),...candWords,...waka.filter(available)];
  const living=[...fish,...animals,...candOrgs].filter(available);
  const cats=cat.filter(available);
  // Unused items tie in leastRecent() and the first in the list wins, so the
  // day's subset is itself rotated: 4:2:2 is then the real trivia:fish:philosophy ratio.
  const knowledge=c.day<serial(2026,12,21)?[]:rotate([...rotate(KNOWLEDGE_ITEMS.filter(x=>x.pool==="trivia"),4,31337),
   ...rotate(KNOWLEDGE_ITEMS.filter(x=>x.pool==="fish"),2,27183),
   ...rotate(KNOWLEDGE_ITEMS.filter(x=>x.pool==="philosophy"),2,16180)],8,14142)
   .map(x=>item(x.id,(x.topic||x.title)+"の話。"+x.catLine,"knowledge",c)).filter(available);
  const bands=[[30,words],[15,living],[20,calendars],[15,milestones.length?milestones:elapsed],[20,cats]].filter(([,a])=>a.length);
  let draw=hash(c.day+7919+salt)%bands.reduce((n,[w])=>n+w,0);
  let primary=null;
  for(const [w,a] of bands){if(draw<w){primary=a===words&&words.includes(word)&&hash(c.day+29+salt)%3!==0?word:atIndex(a,c.day+171+salt);break;}draw-=w;}
  // Additional slots prioritize an unused exact date; the remaining choice
  // disperses across categories in create().extra (M38). Rejected candidates
  // never consume a slot.
  const rest=[...words,...living,...calendars,...elapsed,...cats,...knowledge].filter(q=>q.meta.dailyTopicId!==primary?.meta.dailyTopicId);
  return [...candCal.filter(q=>["anniversary","birthday"].includes(q.meta.dailyForm)),...exact,...(primary?[primary]:[]),...rest].filter((q,i,a)=>a.findIndex(x=>x.meta.dailyTopicId===q.meta.dailyTopicId)===i);
 }
 function select(at,recent=[],salt=0){
  const c=civil(at);if(!c)return null;
  const exact=choose(at,recent);
  if(exact&&["birthday","anniversary"].includes(exact.meta.dailyForm))return exact;
  return variedCandidates(at,[],recent,salt)[0]||null;
 }
 // The note explains; the cat keeps its own words for the bubble. What a remark
 // says about the matter itself (another reading, a relative) is stated plainly.
 function plainNote(text){
  return text.replace(/」ともいわれてるんだ。$/,"」ともいいます。").replace(/(?:んだ|(だ))ともいわれてるんだ。$/,(all,da)=>(da||"")+"とする説もあります。").replace(/てる(?=[とのを、]|$)/g,"ている");
 }
 function noteLookup(entry,label,category,voice,search){
  const lines=[];
  if(entry.reading)lines.push("読み："+entry.reading);
  if(entry.summary)lines.push(entry.summary);
  if(entry.example)lines.push("例："+entry.example);
  if(entry.catNote)lines.push(plainNote(entry.catNote));
  return {label,category,voice,note:lines.join("\n\n"),
   source:entry.source||null,reference:entry.reference||null,search};
 }
 function relatedLine(nodeId){
  const r=KNOWLEDGE_RELATED[nodeId];if(!r)return null;
  // A technique is something in the poem, not another thing it is connected to.
  const line=r.type==="uses_technique"?"歌の技法：「"+r.other+"」"
   :"関連：「"+r.other+"」";
  return {line,evidence:r.evidence};
 }
 // One relative, teacher or friend of the poet a day. The records are secondary
 // sources, named in the source field.
 function poetLine(nodeId,day=0){
  const list=KNOWLEDGE?.authors?.[nodeId];if(!list?.length)return null;
  const p=list[((day%list.length)+list.length)%list.length];
  return {line:p.line.replace(/^(.+?)とは、(.+?)[でに]つながってるんだ。$/,"関連：$1（$2）"),evidence:p.summary};
 }
 function withRelated(info,nodeId){
  const r=relatedLine(nodeId);if(!r)return info;
  return {...info,note:info.note+"\n\n"+r.line,
   source:[info.source,r.evidence?"関連の根拠："+r.evidence:null].filter(Boolean).join("／")||null};
 }
 function lookup(meta){
  if(meta?.kind==="daily_topic"&&meta.dailyForm==="knowledge"||["trivia","trivia_comment"].includes(meta?.kind)){
   const id=meta.kind==="daily_topic"?meta.dailyTopicId:meta.knowledgeId,x=KNOWLEDGE_ITEMS.find(y=>y.id===id);
   // Told as a story, the note adds what the story left out; as a title only, it explains.
   const kid=meta.kind==="daily_topic"?null:(typeof module!=="undefined"&&module.exports?require("./kid-notes.js"):globalThis.CAT_KID_NOTES)?.note(x?.id);
   if(x)return withRelated({label:x.title,category:x.category,voice:kid?"もっと知りたい人へ":"猫の豆知識",
    note:(x.reading?"読み："+x.reading+"\n\n":"")+(kid||x.fact),
    source:x.source,reference:x.reference,
    search:"https://www.google.com/search?q="+encodeURIComponent(x.title)},x.id);
  }
  if(meta?.kind==="daily_topic"&&meta.dailyTopicId==="daily-word"&&meta.dailyForm==="word"&&Number.isSafeInteger(meta.day)){
   const word=wordFor(meta.day),entry=LOOKUP_DATA?.notes?.[word];
   if(entry)return withRelated(noteLookup(entry,"今日の言葉："+word,"今日の話","猫が選んだ言葉","https://www.google.com/search?q="+encodeURIComponent(word+" 意味")),"lookup:"+entry.id);
   return {label:"今日の言葉："+word,category:"今日の話",voice:"猫が選んだ言葉",note:"今日の暦日から選んだ言葉です。意味や用例を調べられます。",source:null,reference:null,search:"https://www.google.com/search?q="+encodeURIComponent(word+" 意味")};
  }
  if(meta?.kind==="daily_topic"&&["fish","animal"].includes(meta.dailyForm)){
   const names=meta.dailyForm==="fish"?FISH:ANIMALS;
   const idx=names.findIndex((_,i)=>meta.dailyTopicId===meta.dailyForm+"-"+i),name=names[idx];
   const entry=name?LOOKUP_DATA?.notes?.[name]:null;
   if(entry)return withRelated(noteLookup(entry,name,"今日の話","猫が選んだ生き物","https://www.google.com/search?q="+encodeURIComponent(name+(meta.dailyForm==="fish"?" 魚":" 動物"))),"lookup:"+entry.id);
   if(name)return {label:name,category:"今日の話",voice:"猫が選んだ生き物",note:"名前や特徴を調べられます。旬や実際の観察を示すものではありません。",source:null,reference:null,search:"https://www.google.com/search?q="+encodeURIComponent(name+(meta.dailyForm==="fish"?" 魚":" 動物"))};
  }
  if(meta?.kind==="daily_topic"&&["word_candidate","organism_candidate"].includes(meta.dailyForm)){
   const pool=meta.dailyForm==="word_candidate"?CAND.words:CAND.organisms;
   const x=pool.find(y=>y.id===meta.dailyTopicId);
   if(x){const label=x.term||x.name;
    return noteLookup(x,meta.dailyForm==="word_candidate"?"今日の言葉："+label:label,"今日の話",meta.dailyForm==="word_candidate"?"猫が選んだ言葉":"猫が選んだ生き物","https://www.google.com/search?q="+encodeURIComponent(label+" 意味"));}
  }
  const candTopic=meta?.kind==="daily_topic"?CAND.calendar.find(x=>x.id===meta.dailyTopicId):null;
  if(candTopic)return {label:candTopic.label,category:"今日の話",voice:"史実・日付の紹介",
   note:(candTopic.summary?candTopic.summary+"\n\n":"")+"資料に記された暦日を基準に、今日との日数・年数を計算しています。時差がある出来事もあります。",
   source:candTopic.source,reference:candTopic.reference,search:"https://www.google.com/search?q="+encodeURIComponent(candTopic.label)};
  const t=meta?.kind==="daily_topic"?byId.get(meta.dailyTopicId):null;
  return t?{label:t.label,category:"今日の話",voice:"史実・日付の紹介",note:"資料に記された暦日を基準に、今日との日数・年数を計算しています。時差がある出来事もあります。",source:t.source,reference:t.url,search:"https://www.google.com/search?q="+encodeURIComponent(t.label)}:null;
 }
 // M29/M30: short authored opinions, never claims about the user's world.
 const WORD_REACTIONS=Object.freeze({
  "余白":"ここ、たくさんあるね。","静寂":"ずっと続くといいね。","花鳥風月":"猫は入っていないのか。","木漏れ日":"その下で寝たい。","温故知新":"古い箱にも新しい使い方があるか。","知足":"おやつについては難しいな。","無常":"昼寝の時間も過ぎていく。","風雅":"しっぽにも風雅はあると思う。","徒然":"猫には得意な時間だ。","一期一会":"毎日会っても、毎回少し違うね。","月白":"窓辺で眺めていたい色だね。","微睡み":"今、ちょうどそれ。","余韻":"最後の一言がなくてもいい。","凪":"静かな水面は眺めるだけでいい。","朧":"はっきりしないものも好きだ。","風待ち":"待つことなら得意だ。","水鏡":"猫の顔が映っていたら面白いね。","灯火":"遠くの小さな明かりが好きだ。"
 });
 const EVENT_REACTIONS=Object.freeze({austen:"長い小説を読むなら、昼寝を挟んでいい？",soseki:"猫の話も読んでみたい。",kenji:"銀河の話を考えると、夜が長くなるね。",hubble:"遠くを見るのもいいけれど、窓も悪くない。",hubble_deploy:"遠い星にも、名前があるんだね。",apollo:"月は眺めるだけでいいかな。",wright:"空を飛べたら、窓の外も歩けるのかな。",webb:"遠くの光について考えると、眠くなる。",voyager1:"帰る場所のことを考えてしまう。",voyager2:"遠くまで行くより、ここで少し休みたい。"});
 const CAT_REACTIONS=Object.freeze({0:"……以上です。",1:"日なたがあれば、だけど。",2:"小さめの箱から調べたい。",5:"想像だけではお腹がいっぱいにならない。",6:"柔らかければ、どこでもいいか。",9:"月は近くに置けないね。",12:"忙しくなる予定もない。",13:"計画はこれで完成。",15:"入り口が狭いと嬉しい。"});
 function reactionData(meta){
  if(!Number.isSafeInteger(meta?.day))return null;
  const id=meta.dailyTopicId,form=meta.dailyForm;
  if(id==="daily-word"&&form==="word"){
   const word=wordFor(meta.day),line=WORD_REACTIONS[word];
   return line?{original:"今日の言葉は「"+word+"」。",subject:"「"+word+"」",line}:null;
  }
  if(["fish","animal"].includes(form)){
   const names=form==="fish"?FISH:ANIMALS;
   const name=names.find((_,i)=>id===form+"-"+i);if(!name)return null;
   const line=form==="fish"?"名前を聞くと、ついお腹のことを考える。":"どんなふうに眠るのか、気になるね。";
   return {original:(form==="fish"?"今日の魚は、":"今日の生き物は、")+name+"。",subject:name,line};
  }
  if(form==="cat"){
   const i=CAT_LINES.findIndex((_,j)=>id==="cat-"+j),line=CAT_REACTIONS[i];
   return line?{original:CAT_LINES[i],subject:"今日の予定",line,immediateOnly:true}:null;
  }
  const topic=byId.get(id),line=EVENT_REACTIONS[id];
  if(!topic||!line||!["elapsed","anniversary","birthday"].includes(form))return null;
  const date=new Date(meta.day*DAY),c={day:meta.day,year:date.getUTCFullYear(),month:date.getUTCMonth()+1,date:date.getUTCDate()};
  if(!Number.isFinite(date.getTime()))return null;
  const q=describe(topic,c,form!=="elapsed");
  if(q.meta.dailyForm!==form||(form!=="elapsed"&&(topic.month!==c.month||topic.date!==c.date)))return null;
  return {original:q.text,subject:topic.label,line};
 }
 function reaction(text,meta,timing){
  const d=reactionData(meta);if(!d||d.original!==text)return null;
  if(timing==="immediate")return d.line;
  if(d.immediateOnly)return null;
  if(timing==="later")return "……さっきの"+d.subject+"の話。"+d.line;
  if(timing==="yesterday")return "昨日、"+d.subject+"の話をしたね。"+d.line;
  return null;
 }
 function dream(text,meta){
  const d=reactionData(meta);return d&&meta.dailyForm==="fish"&&d.original===text?"……"+d.subject+"……。":null;
 }
 function echoLookup(text,meta){
  const d=reactionData(meta);
  if(!d||reaction(d.original,meta,meta.timing)!==text)return null;
  const info=lookup({...meta,kind:"daily_topic"});return info?{...info,voice:"猫の感想"}:null;
 }
 // personal: each browser draws its own line for the day; what was drawn is remembered.
 function create({storage=null,clock=Date.now,random=Math.random,personal=false}={}){
  let seen=[],extras=[],gap=0,gapDay=null;
  const validExtraId=validId;
  function mergeExtras(rows){
   const days=new Map();
   for(const row of rows){if(!row||!Number.isSafeInteger(row.day)||!Array.isArray(row.ids))continue;
    const ids=[...new Set([...(days.get(row.day)||[]),...row.ids.filter(validExtraId)])].slice(0,EXTRA_LIMIT);
    if(ids.length)days.set(row.day,ids);
   }
   return [...days].sort((a,b)=>a[0]-b[0]).slice(-62).map(([day,ids])=>({day,ids}));
  }
  function refreshExtras(){
   try{const v=JSON.parse(storage?.getItem(EXTRA_KEY)||"null");if(v?.version===1&&Array.isArray(v.history))extras=mergeExtras([...extras,...v.history.slice(-62)]);}catch{}
  }
  const clean=value=>Array.isArray(value)?value.filter(x=>x&&Number.isSafeInteger(x.day)&&typeof x.id==="string"&&(validId(x.id)||x.id==="skipped")).slice(-62):[];
  function refresh(){
   try{const v=JSON.parse(storage?.getItem(KEY)||"null");if(v?.version===1){
    const days=new Map([...seen,...clean(v.history)].map(x=>[x.day,x]));seen=[...days.values()].sort((a,b)=>a.day-b.day).slice(-62);
   }}catch{}
  }
  function recentIds(day){
   const days=[...new Set([...seen.map(x=>x.day),...extras.map(x=>x.day)].filter(d=>d<day))].sort((a,b)=>a-b).slice(-10);
   return [...seen.filter(x=>days.includes(x.day)).map(x=>x.id),...extras.filter(x=>days.includes(x.day)).flatMap(x=>x.ids)];
  }
  // M38 dispersion (adopted): extra slots rotate across word / living / cat /
  // waka by longest-unused category, instead of always preferring the word.
  // Design notes, checked against the surrounding selection logic:
  // - Exact anniversaries still come first; gap, chance and the daily cap in
  //   extra() are unchanged, and rejected candidates never consume a slot.
  // - History is the stored extra rows up to today (future rows from a clock
  //   rollback are ignored, matching recentIds), with today's primary topic
  //   appended as the most recent use so an extra does not repeat the
  //   category already shown today when another category is staler.
  // - Within a category the least recently used candidate wins, so faces
  //   rotate instead of following list order; living alternates fish/animal
  //   the same way. Calendar/elapsed extras remain a fallback only, as
  //   before, because the primary bands already cover them.
  // - fresh() is evaluated once per candidate so a stateful freshness check
  //   cannot change its answer mid-selection.
  const extraForm=id=>id.startsWith("knowledge:")?"knowledge":id==="daily-word"?"word":id.startsWith("fish-")?"fish":id.startsWith("animal-")?"animal":id.startsWith("cat-")?"cat":id.startsWith("waka-")?"waka":id.startsWith("calendar-")?"calendar":"elapsed";
  const extraGroup=form=>form==="word"?"word":["fish","animal"].includes(form)?"living":form;
  function pickDispersed(all,fresh,primaryId,day){
   const eligible=all.filter(x=>fresh(x.text,x.meta));
   const exact=eligible.find(x=>["birthday","anniversary"].includes(x.meta.dailyForm));
   if(exact)return exact;
   const history=[...extras].filter(x=>x.day<=day).sort((a,b)=>a.day-b.day).flatMap(x=>x.ids);
   if(primaryId)history.push(primaryId);
   const lastAt=pred=>{for(let i=history.length-1;i>=0;i--)if(pred(history[i]))return i;return -1;};
   const leastRecent=cands=>cands.map((x,i)=>[lastAt(id=>id===x.meta.dailyTopicId),i,x]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])[0]?.[2]||null;
   // Knowledge slots are deliberately rare: at most one per day, and none
   // within 7 days of the previous one. Normally never the day's first extra;
   // after 14 days without any, the first extra may be knowledge so that
   // people who only touch the cat a few times a day can meet it too.
   const todayIds=extras.find(x=>x.day===day)?.ids||[];
   const knowledgeWithin=n=>extras.some(x=>x.day<day&&x.day>=day-n&&x.ids.some(id=>id.startsWith("knowledge:")));
   const knowledgeAllowed=(todayIds.length>=1||!knowledgeWithin(14))&&!todayIds.some(id=>id.startsWith("knowledge:"))&&!knowledgeWithin(7);
   const pool=knowledgeAllowed?eligible:eligible.filter(x=>x.meta.dailyForm!=="knowledge");
   const groups=["word","living","cat","waka","knowledge"]
    .filter(g=>pool.some(x=>extraGroup(x.meta.dailyForm)===g))
    .sort((a,b)=>lastAt(id=>extraGroup(extraForm(id))===a)-lastAt(id=>extraGroup(extraForm(id))===b));
   for(const g of groups){
    let inGroup=pool.filter(x=>extraGroup(x.meta.dailyForm)===g);
    if(g==="living"){
     const forms=[...new Set(inGroup.map(x=>x.meta.dailyForm))]
      .sort((a,b)=>lastAt(id=>extraForm(id)===a)-lastAt(id=>extraForm(id)===b));
     inGroup=inGroup.filter(x=>x.meta.dailyForm===forms[0]);
    }
    const q=leastRecent(inGroup);if(q)return q;
   }
   return pool[0]||null;
  }
 function next(){
   refresh();const at=clock(),c=civil(at);if(!c||seen.some(x=>x.day===c.day))return null;
   refreshExtras();
   // The app says the date by itself, so a line that is only the date would repeat it.
   const draw=()=>select(at,recentIds(c.day),personal?Math.floor(random()*0x40000000):0);
   let topic=draw();for(let i=0;personal&&i<8&&topic?.meta.dailyTopicId==="calendar-date";i++)topic=draw();
   if(!topic)return null;
   seen=[...seen,{day:c.day,id:topic.meta.dailyTopicId}].sort((a,b)=>a.day-b.day).slice(-62);
   try{storage?.setItem(KEY,JSON.stringify({version:1,history:seen}));}catch{}
   return topic;
  }
  // promised: the cat asked the person to come back, so the usual pause and draw are skipped.
  function extra({fresh=()=>true,promised=false}={}){
   refresh();refreshExtras();
   const at=clock(),c=civil(at);
   if(!c||!seen.some(x=>x.day===c.day&&validId(x.id)))return null;
   if(gapDay!==c.day){gapDay=c.day;gap=0;}
   const today=extras.find(x=>x.day===c.day)?.ids||[];
   if(today.length>=EXTRA_LIMIT)return null;
   const minGap=today.length?EXTRA_GAP:FIRST_EXTRA_GAP;
   gap=Math.min(minGap,gap+1);
   if(!promised&&gap<minGap)return null;
   const draw=promised?0:random();if(!Number.isFinite(draw)||draw<0||draw>=(today.length?EXTRA_CHANCE:FIRST_EXTRA_CHANCE)){if(!today.length)gap=0;return null;}
   const primary=seen.find(x=>x.day===c.day).id;
   const recent=recentIds(c.day);
   const all=variedCandidates(at,[primary,...today,...(personal?["calendar-date"]:[])],recent);
   const q=pickDispersed(all,fresh,primary,c.day);
   if(!q)return null;
   extras=mergeExtras([...extras,{day:c.day,ids:[...today,q.meta.dailyTopicId]}]);gap=0;
   try{storage?.setItem(EXTRA_KEY,JSON.stringify({version:1,history:extras}));}catch{}
   return q;
  }
  return {next,extra};
 }
 return Object.freeze({KEY,EXTRA_KEY,KNOWLEDGE_ITEMS,plainNote,relatedLine,poetLine,EXTRA_LIMIT,EXTRA_GAP,EXTRA_CHANCE,FIRST_EXTRA_GAP,FIRST_EXTRA_CHANCE,TOPICS,civil,choose,select,wordFor,lookup,reaction,dream,echoLookup,bonusCandidates,variedCandidates,create});
});
