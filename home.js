/* Living on the home screen. An iPhone gives a page added to the home screen its own,
   empty storage, so the cat always keeps what matters in the page address (after "#",
   which is never sent to any server), and more of it while the instructions are open. The new home unpacks it
   once, and only when it remembers nothing yet. Android browsers share their storage.
   Runs before every script that reads storage. */
const CAT_HOME=(()=>{
 const KEY="something-cat.home.v1",MARK="#cat=",MAX_BYTES=4500,EVERYDAY_BYTES=1800,DAY=86400000;
 const MEMORY="something-cat.memory.v1",META="something-cat.meta.v1",WORLD="something-cat.evolving-world.v1",DAILY="something-cat.daily-topic.v1",EXTRA="something-cat.daily-extra.v1",READING="something-cat.reading.v1",OFF="something-cat.usage.v1.off";
 const RULES=Object.freeze({visitDays:2,turns:2,asks:3,ignoredDays:14,openedDays:60});
 const LINES=Object.freeze(["おうちの画面に、すみたいな。","いつもの画面に、いてもいい？","すぐ会えるところに、いたいな。"]);
 const ARRIVED="ひっこし、できた。前のことも、覚えてるよ。";
 const TOGETHER=Object.freeze({ios:"思い出も、いっしょに引っ越せるよ。虫眼鏡を押すと、やり方が出るよ。",android:"思い出も、そのまま続くよ。虫眼鏡を押すと、やり方が出るよ。"}),LATER="引っ越しは、いつでもいいよ。やり方は「記録について」にもあるよ。";
 const IOS_NOTE="木や思い出も、いっしょに引っ越します。",IOS_MORE="出てきた画面で「表示を増やす」を押します。",IOS_LIST="下へ動かして、「ホーム画面に追加」を押します。",IOS_ADD="「追加」を押します。「Webアプリとして開く」が出ているときは、オンのままにします。";
 const SHARE_BAR=Object.freeze({src:"assets/home-share.webp",width:780,height:115,large:"assets/home-share-large.webp",alt:"画面の左上、アドレスの左にある共有ボタンに丸がついた画像"});
 const SHARE_ICON=Object.freeze({src:"assets/home-share-icon.webp",width:128,height:128,alt:"共有ボタンの絵。四角から上向きの矢印が出ている"});
 const SHARE_MORE=Object.freeze({src:"assets/home-more.webp",width:1100,height:370,large:"assets/home-more.webp",alt:"右端にある「表示を増やす」に丸がついた画像"});
 const SHARE_LIST=Object.freeze({src:"assets/home-ios.webp",width:780,height:272,large:"assets/home-ios-large.webp",alt:"一覧の下のほうにある「ホーム画面に追加」に丸がついた画像"});
 const GUIDES=Object.freeze({
  "ios-chrome":Object.freeze({steps:Object.freeze(["左上の共有ボタンを押します。",IOS_MORE,IOS_LIST,IOS_ADD]),shots:Object.freeze([SHARE_BAR,SHARE_MORE,SHARE_LIST]),note:IOS_NOTE}),
  ios:Object.freeze({steps:Object.freeze([
    "このボタンを押します。見えないときは、「…」を押すと「共有」があります。",
    IOS_MORE,
    IOS_LIST,
    IOS_ADD]),
   shots:Object.freeze([SHARE_ICON,SHARE_MORE,SHARE_LIST]),note:IOS_NOTE}),
  android:Object.freeze({steps:Object.freeze([
    "Chromeの右上の「︙」を押します。",
    "「ホーム画面に追加」を押します。",
    "「インストール」か「追加」を押します。"]),
   shots:Object.freeze([]),note:"木や思い出は、そのまま続きます。"})
 });
 const LABEL="ホーム画面に追加する\n方法はこちら",KANA_LABEL="ホームがめんに ついかする\nほうほうは こちら";
 // Only browsers whose menus match the instructions; pages opened inside other apps cannot be added.
 function platform(n={}){
  const ua=n.userAgent||"";
  if(/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&n.maxTouchPoints>1))return /CriOS\//.test(ua)?"ios-chrome":/Version\/[\d.]+.*Safari\//.test(ua)&&!/FxiOS|EdgiOS|OPiOS|GSA|Line\/|FBAN|FBAV|Instagram/.test(ua)?"ios":"ios-other";
  if(/Android/.test(ua))return /Chrome\//.test(ua)&&!/; wv\)|Version\/|SamsungBrowser|EdgA|OPR|Firefox|Line\/|FBAN|FBAV|Instagram/.test(ua)?"android":"android-other";
  return "other";
 }
 const bytes=text=>new TextEncoder().encode(text);
 const encode=text=>btoa(Array.from(bytes(text),b=>String.fromCharCode(b)).join("")).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
 const decode=code=>new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(atob(code.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)));
 const read=(storage,key)=>{try{return JSON.parse(storage.getItem(key)||"null");}catch{return null;}};
 const text=(storage,key)=>{try{return storage.getItem(key);}catch{return null;}};
 const only=(row,keys)=>Object.fromEntries(keys.filter(k=>row[k]!==undefined&&row[k]!==null).map(k=>[k,row[k]]));
 // Every reader treats a missing count as zero.
 const some=row=>Object.fromEntries(Object.entries(row||{}).filter(([,n])=>n!==0));
 const top=list=>Array.isArray(list)?[...list].filter(Array.isArray).sort((a,b)=>b[1]-a[1]).slice(0,8):[];
 /* The whole diary would not fit in an address. Totals, the tree and settings always go;
    then the newest entries of each list take turns until the space is used up. */
 function pack(storage,max=MAX_BYTES){
  const memory=read(storage,MEMORY),meta=read(storage,META),world=read(storage,WORLD),out={},queues=[];
  const fill=(target,name,list,limit)=>{target[name]=[];if(Array.isArray(list))queues.push({target,name,rest:list.slice(-limit)});};
  if(memory?.version===1){
   const m=out[MEMORY]={...only(memory,["version","firstAt","lastAt","totalTaps","totalSpoken","previousActiveAt","visitMentionDay","lastReflectionAt","lastButterflyAt","butterflyMentionDay"]),trimmed:true};
   fill(m,"events",memory.events,60);fill(m,"archive",memory.archive,4);fill(m,"moods",memory.moods,14);
  }
  if(meta?.version===1){
   const m=out[META]={...only(meta,["version","day","poemDays","poemGaps","last","prediction","relationshipDay"]),total:some(meta.total),today:some(meta.today),objects:some(meta.objects),regions:some(meta.regions),kigo:top(meta.kigo),words:top(meta.words),topics:top(meta.topics),
    commands:Object.fromEntries(Object.entries(meta.commands||{}).filter(([,row])=>row?.used>0))};
   fill(m,"days",Array.isArray(meta.days)?meta.days.map(d=>({...d,counts:some(d?.counts),regions:some(d?.regions)})):[],14);
  }
  if(world){const w=out[WORLD]={...world};if(Array.isArray(world.events))fill(w,"events",world.events,6);}
  for(const key of [DAILY,EXTRA]){const row=read(storage,key);if(row?.version===1){out[key]={version:1};fill(out[key],"history",row.history,12);}}
  const mode=text(storage,READING);if(mode)out[READING]=mode;
  if(text(storage,OFF)==="1")out[OFF]="1";
  if(!out[MEMORY]&&!out[WORLD])return null;
  let used=bytes(JSON.stringify({v:1,keep:out})).length;
  if(used>max)return null;
  for(let open=queues;open.length;){
   open=open.filter(q=>{
    if(!q.rest.length)return false;
    const row=q.rest.at(-1),size=bytes(JSON.stringify(row)).length+1;
    if(used+size>max)return false;
    used+=size;q.target[q.name].unshift(q.rest.pop());return true;
   });
  }
  return MARK+encode(JSON.stringify({v:1,keep:out}));
 }
 function unpack(hash){
  if(typeof hash!=="string"||!hash.startsWith(MARK)||hash.length>MAX_BYTES*2)return null;
  try{
   const box=JSON.parse(decode(hash.slice(MARK.length)));if(box?.v!==1||!box.keep)return null;
   const rows=[];
   for(const key of [MEMORY,META,WORLD,DAILY,EXTRA]){const row=box.keep[key];if(row&&typeof row==="object"&&!Array.isArray(row))rows.push([key,JSON.stringify(row)]);}
   if(typeof box.keep[READING]==="string"&&box.keep[READING].length<10)rows.push([READING,box.keep[READING]]);
   if(box.keep[OFF]==="1")rows.push([OFF,"1"]);
   return rows.length?rows:null;
  }catch{return null;}
 }
 // True when the memories have just moved in. A home that already has memories keeps its own.
 function arrive({storage,hash,standalone}){
  if(!standalone||!storage)return false;
  try{
   if([MEMORY,META,WORLD].some(key=>storage.getItem(key)!==null))return false;
   const rows=unpack(hash);if(!rows)return false;
   for(const [key,value] of rows)storage.setItem(key,value);
   storage.setItem(KEY,JSON.stringify({version:1,greet:true}));
   return true;
  }catch{return false;}
 }
 // When to ask: someone who came back on another day, a little into the visit, and rarely.
 function create({storage=null,clock=Date.now,random=Math.random,device="other",standalone=false,fresh=()=>true}={}){
  const guide=GUIDES[device]||null,int=n=>Number.isSafeInteger(n)&&n>=0?n:0;let turns=0,done=false;
  const state=()=>{const s=read(storage,KEY);return {version:1,asked:int(s?.asked),until:Number.isFinite(s?.until)?s.until:0,installed:s?.installed===true,greet:s?.greet===true};};
  const save=s=>{try{storage?.setItem(KEY,JSON.stringify(s));}catch{}};
  const rest=(s,days)=>save({...s,until:clock()+days*DAY});
  if(standalone&&storage)save({...state(),installed:true});
  const due=enough=>{
   if(done||standalone||!guide||!storage||turns<enough)return false;
   const s=state();
   // A clock moved backwards must not silence the cat for good, nor make it nag.
   return !s.installed&&s.asked<RULES.asks&&clock()>=s.until&&int(read(storage,WORLD)?.visitDays)>=RULES.visitDays;
  };
  return {
   turn(){turns++;return this.ask(RULES.turns);},
   // Hands have stopped: one turn is enough by then.
   ask(enough=1){
    if(!due(enough))return null;
    const lines=LINES.filter(fresh);if(!lines.length)return null;
    done=true;const s=state();rest({...s,asked:s.asked+1},RULES.ignoredDays);
    return lines[Math.min(lines.length-1,Math.floor(random()*lines.length))];
   },
   // The news of the move waits until it has really been said.
   news:()=>state().greet?ARRIVED:null,
   told(){save({...state(),greet:false});},
   together:()=>guide&&TOGETHER[device==="android"?"android":"ios"],
   opened(){rest(state(),RULES.openedDays);},
   installed(){save({...state(),installed:true});},
   card:()=>guide&&{home:true,label:"ホーム画面に追加する方法",category:"",voice:"",note:"",reportable:false,guide}
  };
 }
 return Object.freeze({KEY,MARK,MAX_BYTES,EVERYDAY_BYTES,LATER,RULES,LINES,ARRIVED,GUIDES,LABEL,KANA_LABEL,platform,pack,unpack,arrive,create});
})();
if(typeof module!=="undefined")module.exports=CAT_HOME;
else{
 globalThis.CAT_HOME=CAT_HOME;
 let storage=null;try{storage=window.localStorage;}catch{}
 const device=CAT_HOME.platform(navigator),standalone=navigator.standalone===true||matchMedia("(display-mode: standalone)").matches;
 const moved=CAT_HOME.arrive({storage,hash:location.hash,standalone:navigator.standalone===true});
 const bare=()=>{if(location.hash.startsWith(CAT_HOME.MARK))history.replaceState(history.state,"",location.pathname+location.search);};
 bare();
 // A manifest would replace the address with a fixed one, and the memories would be left behind.
 if(!device.startsWith("ios")){const link=document.createElement("link");link.rel="manifest";link.href="manifest.webmanifest";document.head.append(link);}
 globalThis.CAT_HOME_PAGE={device,standalone,moved,
  // Whenever the page is added, the address already holds the memories.
  carry(open=false){
   if(standalone||!storage||device!=="ios"&&device!=="ios-chrome")return;
   const packed=CAT_HOME.pack(storage,open?CAT_HOME.MAX_BYTES:CAT_HOME.EVERYDAY_BYTES);
   if(packed&&packed!==location.hash)try{history.replaceState(history.state,"",packed);}catch{}
  }};
}
