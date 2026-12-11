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
 const choose=(xs,r)=>xs[Math.min(xs.length-1,Math.floor(r()*xs.length))];
 function createEnvironment({clock=Date.now,random=Math.random}={}){
  let active=null,nextAt=0,attemptAt=-Infinity,serial=0;
  function current(){if(active&&clock()>=active.until)active=null;return active?{...active}:null;}
  function draw(){let p=random()*100;for(const o of OBJECTS){p-=o.weight;if(p<0)return o;}return OBJECTS.at(-1);}
  function response(o,phase,resting){
   const r=random(),lines=resting?o.dream:o[phase];
   if(r>=(resting?.10:phase==="appear"?.38:.55))return null;
   return choose(lines,random);
  }
  function spawn({resting=false,idle=false}={}){
   const now=clock();if(current()||now<nextAt||now-attemptAt<1400)return null;
   attemptAt=now;
   if(random()>=(idle?.045:resting?.075:.18))return null;
   const o=draw();
   active={id:++serial,kind:o.id,label:o.label,createdAt:now,until:now+o.duration,side:random()<.5?"left":"right"};
   // Cooldown starts at appearance and lasts beyond its lifetime.
   nextAt=active.until+20000+Math.floor(random()*25000);
   return {event:{...active},speech:response(o,"appear",resting),phase:"appear"};
  }
  function interact(id,{resting=false}={}){
   const v=current();if(!v||v.id!==id)return null;
   const o=OBJECTS.find(o=>o.id===v.kind);active=null;
   return {event:v,speech:response(o,"touch",resting),phase:"depart"};
  }
  return {spawn,interact,current};
 }
 return {OBJECTS,createEnvironment};
})();
if(typeof module!=="undefined")module.exports=CAT_ENVIRONMENT;
