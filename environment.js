/* A tiny world. No network, no timers or DOM in the state engine. */
const CAT_ENVIRONMENT=(()=>{
 const OBJECTS=Object.freeze([
  {id:"mouse",label:"ねずみ",weight:34,duration:6500,appear:["……ねずみ。","いたね。","そっちに行った。","逃げたかな。"],touch:["逃げた。","小さいね。","……見ていたよ。"],dream:["……ねずみ……。","……待て……。"]},
  {id:"butterfly",label:"蝶",weight:17,duration:8500,appear:["蝶。","風じゃない。","飛ぶんだね。"],touch:["行っちゃった。","触れないほうがいいよ。"],dream:["……ひらひら……。"]},
  {id:"leaf",label:"葉っぱ",weight:15,duration:11500,appear:["葉っぱ。","どこから来たの。","風かな。"],touch:["かさかさ。","葉っぱだった。"],dream:["……落ち葉……。"]},
  {id:"light",label:"小さな光",weight:13,duration:5000,appear:["何か光った。","そこ。","……何だ。"],touch:["消えたね。","つかまらない。"],dream:["……きらきら……。"]},
  {id:"yarn",label:"毛糸玉",weight:10,duration:12000,appear:["丸い。","毛糸。","ころころ。"],touch:["転がった。","ほどけるよ。"],dream:["……ころころ……。"]},
  {id:"fish",label:"魚",weight:5,duration:6500,appear:["魚。","おなかすいた。","……食べたい。"],touch:["あっ。","魚、どこ。"],dream:["……焼き魚……。","……かつお……。"]},
  {id:"moth",label:"蛾",weight:4,duration:8000,appear:["夜の蝶みたい。","何か飛んでる。"],touch:["ひらり。","そっちへ行った。"],dream:["……灯り……。"]},
  {id:"feather",label:"羽",weight:2,duration:10000,appear:["羽。","鳥はどこ。","ふわふわ。"],touch:["風が持っていった。","軽いね。"],dream:["……ふわ……。"]}
 ].map(v=>Object.freeze({...v,appear:Object.freeze(v.appear),touch:Object.freeze(v.touch),dream:Object.freeze(v.dream)})));
 const SEASON_WEIGHTS=Object.freeze({
  spring:Object.freeze([28,28,12,10,9,5,5,3]),
  summer:Object.freeze([24,24,10,18,7,5,9,3]),
  autumn:Object.freeze([28,12,30,11,9,5,3,2]),
  winter:Object.freeze([34,6,10,16,22,6,2,4])
 });
 function seasonAt(at){const m=new Date(at).getMonth()+1;return !Number.isFinite(m)?null:m>=3&&m<=5?"spring":m>=6&&m<=8?"summer":m>=9&&m<=11?"autumn":"winter";}
 function idleChance({earlyIdle=false,elapsed=Infinity,resting=false,seen=false}={}){
  return earlyIdle&&!resting&&!seen&&elapsed>=20000&&elapsed<=180000?.14:.045;
 }
 const AFTERTHOUGHT=Object.freeze({mouse:"さっきのねずみ、うまく隠れたね。",butterfly:"さっきの蝶、もう少し眺めていたかったな。",leaf:"さっきの葉っぱ、風に乗ったのかな。",light:"さっきの光、何だったんだろう。",yarn:"さっきの毛糸、丸いままがいいね。",fish:"さっきの魚、まだ気になる。",moth:"さっきの蛾、静かに飛んでいたね。",feather:"さっきの羽、軽そうだったな。"});
 const choose=(xs,r)=>xs[Math.min(xs.length-1,Math.floor(r()*xs.length))];
 function createEnvironment({clock=Date.now,random=Math.random,earlyIdle=false,seasonal=false}={}){
  const started=clock();
  let active=null,nextAt=0,attemptAt=-Infinity,serial=0,seen=false,lastShown=null;
  function current(){if(active&&clock()>=active.until)active=null;return active?{...active}:null;}
  function draw(now){const weights=seasonal?SEASON_WEIGHTS[seasonAt(now)]:null;let p=random()*100;for(let i=0;i<OBJECTS.length;i++){p-=weights?.[i]??OBJECTS[i].weight;if(p<0)return OBJECTS[i];}return OBJECTS.at(-1);}
  function response(o,phase,resting){
   const r=random(),lines=resting?o.dream:o[phase];
   if(r>=(resting?.10:phase==="appear"?.38:.55))return null;
   return choose(lines,random);
  }
  function spawn({resting=false,idle=false}={}){
   const now=clock();if(current()||now<nextAt||now-attemptAt<1400)return null;
   attemptAt=now;
   if(random()>=(idle?idleChance({earlyIdle,elapsed:now-started,resting,seen}):resting?.075:.18))return null;
   const o=draw(now);
   active={id:++serial,kind:o.id,label:o.label,createdAt:now,until:now+o.duration,side:random()<.5?"left":"right"};
   // Cooldown starts at appearance and lasts beyond its lifetime.
   nextAt=active.until+20000+Math.floor(random()*25000);
   return {event:{...active},speech:response(o,"appear",resting),phase:"appear"};
  }
  function interact(id,{resting=false}={}){
   const v=current();if(!v||v.id!==id)return null;
   const o=OBJECTS.find(o=>o.id===v.kind);active=null;if(lastShown?.id===id)lastShown.departedAt=clock();
   return {event:v,speech:response(o,"touch",resting),phase:"depart"};
  }
  // The DOM calls presented only after inserting the visible object. A staged
  // appearance that is cancelled cannot produce a recollection.
  function presented(id){
   const v=current();if(!v||v.id!==id||lastShown?.id===id)return false;
   seen=true;lastShown={...v,shownAt:clock(),departedAt:v.until,used:false};return true;
  }
  function discard(id){if(active?.id!==id||lastShown?.id===id)return false;active=null;return true;}
  function afterthought({fresh=()=>true}={}){
   const v=lastShown,now=clock();
   if(!v||v.used||current()||now<v.departedAt+8000||now>v.departedAt+120000)return null;
   const text=AFTERTHOUGHT[v.kind];if(!text||!fresh(text)||random()>=.20)return null;
   v.used=true;return {text,meta:{kind:"world_afterthought",object:v.kind,environmentAt:v.shownAt}};
  }
  return {spawn,interact,current,presented,discard,afterthought};
 }
 return {OBJECTS,SEASON_WEIGHTS,seasonAt,idleChance,createEnvironment};
})();
if(typeof module!=="undefined")module.exports=CAT_ENVIRONMENT;
