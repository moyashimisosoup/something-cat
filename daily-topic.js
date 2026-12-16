"use strict";
// M26a: original Japanese factual descriptions with source links; no runtime network.
(function(root,factory){
 const api=factory();
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 else root.CAT_DAILY=api;
})(typeof globalThis!=="undefined"?globalThis:this,()=>{
 const KEY="something-cat.daily-topic.v1",DAY=86400000;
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
 ["slim",2024,1,20,"event","SLIMの月面着陸","日本のSLIMが月面に着陸した","JAXA：小型月着陸実証機（SLIM）の月面着陸の結果・成果等（日本標準時）","https://www.jaxa.jp/press/2024/01/20240125-1_j.html"]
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
  const elapsed=c.day-serial(t.year,t.month,t.date);
  let text;
  if(exact.length){
   const years=c.year-t.year;
   text=t.kind==="birth"?"今日は、"+t.label+"が生まれた日。"+years+"年前だね。":years+"年前の今日、"+t.verb+"んだって。";
  }else{
   text=t.verb+"日から、今日で"+elapsed.toLocaleString("ja-JP")+"日。";
  }
  return {text,meta:{kind:"daily_topic",dailyTopicId:t.id,dailyForm:exact.length?(t.kind==="birth"?"birthday":"anniversary"):"elapsed",day:c.day,elapsedDays:elapsed}};
 }
 function lookup(meta){
  const t=meta?.kind==="daily_topic"?byId.get(meta.dailyTopicId):null;
  return t?{label:t.label,category:"今日の話",voice:"史実・日付の紹介",note:"資料に記された暦日を基準に、今日との日数・年数を計算しています。時差がある出来事もあります。",source:t.source,reference:t.url,search:"https://www.google.com/search?q="+encodeURIComponent(t.label)}:null;
 }
 function create({storage=null,clock=Date.now}={}){
  let seen=[];
  const clean=value=>Array.isArray(value)?value.filter(x=>x&&Number.isSafeInteger(x.day)&&typeof x.id==="string"&&(byId.has(x.id)||x.id==="skipped")).slice(-62):[];
  function refresh(){
   try{const v=JSON.parse(storage?.getItem(KEY)||"null");if(v?.version===1){
    const days=new Map([...seen,...clean(v.history)].map(x=>[x.day,x]));seen=[...days.values()].sort((a,b)=>a.day-b.day).slice(-62);
   }}catch{}
  }
  function next(){
   refresh();const at=clock(),c=civil(at);if(!c||seen.some(x=>x.day===c.day))return null;
   const topic=choose(at,seen.filter(x=>x.day<c.day).slice(-10).map(x=>x.id));
   if(!topic)return null;
   seen=[...seen,{day:c.day,id:topic.meta.dailyTopicId}].sort((a,b)=>a.day-b.day).slice(-62);
   try{storage?.setItem(KEY,JSON.stringify({version:1,history:seen}));}catch{}
   return topic;
  }
  return {next};
 }
 return Object.freeze({KEY,TOPICS,civil,choose,lookup,create});
});
