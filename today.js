/* The first thing said each day: the date, and today's weather where the person chose.
   Then what kind of day it is, so that tomorrow is worth coming back for.
   The forecast is the Japan Meteorological Agency's own, put into fewer words; nothing is
   predicted here. No DOM. The network is only touched through the fetch it is given. */
const CAT_TODAY=(()=>{
 const KEY="something-cat.today.v1",OFFICE="https://www.jma.go.jp/bosai/forecast/data/forecast/";
 const DEFAULT="130000",TIMEOUT=6000,STALE=3*3600000;
 // office | prefecture | the town the cat names | area code, only when the first one is elsewhere
 const PLACES=Object.freeze(`016000|北海道|札幌
020000|青森|青森
030000|岩手|盛岡
040000|宮城|仙台
050000|秋田|秋田
060000|山形|山形
070000|福島|福島
080000|茨城|水戸
090000|栃木|宇都宮
100000|群馬|前橋
110000|埼玉|さいたま|110010
120000|千葉|千葉
130000|東京|東京
140000|神奈川|横浜
150000|新潟|新潟
160000|富山|富山
170000|石川|金沢
180000|福井|福井
190000|山梨|甲府
200000|長野|長野
210000|岐阜|岐阜
220000|静岡|静岡
230000|愛知|名古屋
240000|三重|津
250000|滋賀|大津
260000|京都|京都
270000|大阪|大阪
280000|兵庫|神戸
290000|奈良|奈良
300000|和歌山|和歌山
310000|鳥取|鳥取
320000|島根|松江
330000|岡山|岡山
340000|広島|広島
350000|山口|山口|350020
360000|徳島|徳島
370000|香川|高松
380000|愛媛|松山
390000|高知|高知
400000|福岡|福岡
410000|佐賀|佐賀
420000|長崎|長崎
430000|熊本|熊本
440000|大分|大分
450000|宮崎|宮崎
460100|鹿児島|鹿児島
471000|沖縄|那覇`.split("\n").map(row=>{const [id,name,town,area]=row.split("|");return Object.freeze({id,name,town,area:area||null});}));
 const place=id=>PLACES.find(p=>p.id===id)||PLACES.find(p=>p.id===DEFAULT);
 const WEEK=["日","月","火","水","木","金","土"];
 // One kind of story for each day of the week. card: which hand the speaker deals it from.
 const THEMES=Object.freeze([
  {card:"riddle",name:"なぞなぞ",line:"日曜日は、なぞなぞの日。",next:"明日は日曜日だから、なぞなぞを出すよ。"},
  {card:"creature",name:"変わった生き物",line:"月曜日は、変わった生き物の日。",next:"明日は月曜日だから、変わった生き物の話をするよ。"},
  {card:"wonder",name:"世界の話",line:"火曜日は、世界の話の日。",next:"明日は火曜日だから、世界の話をするよ。"},
  {card:"fish",name:"魚",line:"水曜日は、魚の日。",next:"明日は水曜日だから、魚の日だよ。大事な日。"},
  {card:"trivia",name:"豆知識",line:"木曜日は、豆知識の日。",next:"明日は木曜日だから、豆知識を用意しておくね。"},
  {card:"culture",name:"遠い国のくらし",line:"金曜日は、遠い国のくらしの日。",next:"明日は金曜日だから、遠い国のくらしの話をするよ。"},
  {card:"waka",name:"百人一首",line:"土曜日は、百人一首の日。",next:"明日は土曜日だから、百人一首を読むよ。"}
 ].map(Object.freeze));
 const SPECIAL=Object.freeze({
  "1-1":"あけまして、おめでとう。今年も、だいたい寝てるよ。","1-2":"いい夢、見た？","1-7":"七草がゆの日だよ。草だけなのか。",
  "2-14":"チョコは、猫にはだめなんだよ。にぼしなら、いい。","2-22":"にゃん、にゃん、にゃん。猫の日だよ。","3-3":"ひなまつりだね。だんを見ると、のぼりたくなる。",
  "4-1":"今日はイヌだよ。……うそ。","5-5":"こどもの日だね。こいのぼり、おいしそう。","7-7":"七夕だよ。願いごとは、かつおぶし。",
  "8-8":"世界猫の日だよ。いつもどおりにするね。","10-31":"ハロウィンだね。おばけより、そうじきがこわい。","11-1":"わん、わん、わん。……犬の日だって。",
  "12-24":"イブだね。くつ下の中、せまくていいよ。","12-25":"メリークリスマス。箱だけ、ちょうだい。","12-31":"大みそかだね。来年も、ここにいるよ。"
 });
 const SKY=Object.freeze({
  sun:["ひなたぼっこの日だね。","窓のところ、あいてるかな。","毛布をほしたら、ふかふかだね。","影が、くっきりしてるよ。","お日さまの当たる場所、とっておいて。"],
  cloud:["お日さま、雲のふとんで寝てるね。","雲のかたち、見る日だね。","まぶしくないから、目がまんまるだよ。","昼寝には、ちょうどいい明るさ。","魚の形の雲、さがしてる。"],
  rain:["かさ、わすれないでね。","雨の音を聞く係を、やっておくね。","ぬれるのは、まかせた。","水たまりは、とびこえてね。","ひげが、ちょっと重い。"],
  snow:["足あと、つけたいな。ちょっとだけ。","こたつの中から、見ておくね。","すべらないでね。四本足でも、すべるの。","白い猫が、見つからなくなるね。","雪は、食べると冷たいよ。"]
 });
 const DAY_LINES=Object.freeze([
  ["何もしない日だね。毎日だけど。","ゆっくりしていって。"],["始まっちゃったね。","月曜日だけ、ちょっと長い気がする。"],["まだ火曜日なんだね。","火の日なのに、こたつはつけていいの？"],
  ["まんなかの日だね。","水の日だけど、おふろには入らないよ。"],["あと少しだね。","木の日だから、つめをといでおくね。"],["金の日だね。金のごはん皿は、ないよ。","明日、お休みの人もいるんだって。"],["昼寝を、二回する日だよ。","土の日だね。ほっておくね、穴を。"]
 ]);
 const pick=(a,random)=>a[Math.min(a.length-1,Math.floor(random()*a.length))];
 const dayOf=at=>{const d=new Date(at);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
 const themeAt=at=>THEMES[new Date(at).getDay()];
 const teaser=at=>THEMES[(new Date(at).getDay()+1)%7].next;
 // "くもり　夜　雪　所により　雷　を伴う" -> くもりのち雪. Places that differ are left to `also`.
 function shorten(text){
  const [main,...rest]=String(text||"").replace(/[\s　]+/g," ").split(/ ?(?:所により|山地 では|山沿い では|海上 では|ただし) ?/);
  const word=/晴れ|くもり|雪か雨|雨か雪|雨|雪/g,found=[...main.matchAll(word)];
  if(!found.length)return null;
  const first=found[0][0],second=found.find(m=>m[0]!==first);
  const between=second?main.slice(found[0].index+first.length,second.index):"";
  const phrase=second?first+(/時々|一時/.test(between)?"時々":"のち")+second[0]:first;
  const wet=main.includes("雪")?"snow":main.includes("雨")?"rain":null,far=rest.join(" ");
  const also=wet?null:/雪か雨|雨か雪/.test(far)?"雨か雪":far.includes("雪")?"雪":far.includes("雨")?"雨":null;
  // Rain or snow for only part of the day is never dropped.
  const brief=found.map(m=>m[0]).find(w=>/[雨雪]/.test(w)&&[...w].some(c=>/[雨雪]/.test(c)&&!phrase.includes(c)))||null;
  return {phrase,brief,also,kind:wet||(first==="晴れ"?"sun":"cloud")};
 }
 // The entry for this very day, or nothing: an old forecast is never passed off as today's.
 function read(data,id,at){
  try{
   const p=place(id),series=data[0].timeSeries[0],i=series.timeDefines.findIndex(t=>String(t).slice(0,10)===dayOf(at));
   const area=(p.area&&series.areas.find(a=>a.area.code===p.area))||series.areas[0],short=i<0?null:shorten(area.weathers[i]);
   return short&&{...short,place:p.id,town:p.town,day:dayOf(at)};
  }catch{return null;}
 }
 const sentence=w=>w.town+"は、"+w.phrase+"だって。"+(w.brief?w.brief+"の時間もあるみたい。":"")+(w.also?"ところによって、"+w.also+"も。":"");
 function create({storage=null,clock=Date.now,random=Math.random,fetch=null}={}){
  let said=null,chosen=DEFAULT,weather=null,asking=0,without=null,fetchedAt=-Infinity;
  function load(){try{const v=JSON.parse(storage?.getItem(KEY)||"null");if(v?.version===1){if(/^\d{4}-\d\d-\d\d$/.test(v.day||""))said=v.day;if(PLACES.some(p=>p.id===v.place))chosen=v.place;}}catch{}}
  function save(){try{storage?.setItem(KEY,JSON.stringify({version:1,day:said,place:chosen}));}catch{}}
  load();
  const due=()=>{load();return said!==dayOf(clock());};
  const current=()=>weather&&weather.day===dayOf(clock())&&weather.place===chosen?weather:null;
  // Only the chosen prefecture's file is asked for; nothing about the person goes along.
  async function refresh(){
   if(!fetch)return null;const mine=++asking,id=chosen,stop=typeof AbortController==="undefined"?null:new AbortController(),timer=stop&&setTimeout(()=>stop.abort(),TIMEOUT);
   try{const r=await fetch(OFFICE+id+".json",{credentials:"omit",referrerPolicy:"no-referrer",...(stop?{signal:stop.signal}:{})});if(!r.ok)return null;
    const found=read(await r.json(),id,clock());if(mine!==asking)return null;weather=found;if(found)fetchedAt=clock();return found;
   }catch{return null;}finally{if(timer)clearTimeout(timer);}
  }
  const wanted=()=>due()&&(!current()||clock()-fetchedAt>STALE);
  const meta=w=>({kind:"today",place:chosen,...(w?{sky:w.kind}:{})});
  // newcomer: only the greeting; the theme of the day can wait until tomorrow.
  function next({newcomer=false}={}){
   const at=clock(),d=new Date(at);
   if(due()){
    said=dayOf(at);save();const w=current(),special=SPECIAL[(d.getMonth()+1)+"-"+d.getDate()];without=w?null:said;
    const text=(d.getMonth()+1)+"月"+d.getDate()+"日、"+WEEK[d.getDay()]+"曜日。"+(w?sentence(w):"")+(special||pick(w?SKY[w.kind]:DAY_LINES[d.getDay()],random));
    return {text,meta:meta(w),theme:newcomer?null:themeAt(at)};
   }
   // The forecast came a moment too late for the greeting: it is said once, afterwards.
   const late=without===dayOf(at)?current():null;if(!late)return null;
   without=null;return {text:sentence(late)+pick(SKY[late.kind],random),meta:meta(late),theme:null};
  }
  async function choose(id){
   if(!PLACES.some(p=>p.id===id))return null;chosen=id;weather=null;without=null;save();
   const w=await refresh();if(chosen!==id)return null;
   return {text:w?sentence(w)+pick(SKY[w.kind],random):place(id).town+"だね。天気は、まだ聞こえてこない。",meta:meta(w)};
  }
  return {due,wanted,refresh,next,choose,get place(){return chosen;}};
 }
 // The date and the weather are said aloud, so the card only offers what is not: the place.
 function lookup(meta){return meta?.kind==="today"?{today:true,label:"天気の場所",place:place(meta.place).id,reportable:false}:null;}
 return Object.freeze({KEY,DEFAULT,PLACES,THEMES,SPECIAL,SKY,DAY_LINES,themeAt,teaser,shorten,read,create,lookup,dayOf});
})();
if(typeof module!=="undefined")module.exports=CAT_TODAY;
if(typeof globalThis!=="undefined")globalThis.CAT_TODAY=CAT_TODAY;
