/* The cat sometimes says when to come back, and remembers having said so.
   The promise lives in the ordinary speech record (meta), not in a new store.
   Pure logic: no DOM, storage or network dependency. */
const CAT_NEXT_VISIT=(()=>{
 const MINUTE=60000,HOUR=60*MINUTE,MINUTES=Object.freeze([5,10,15,30]);
 // said is counted in this visit; a promise is made at most once per page and twice a day.
 const MIN_SPOKEN=6,CHANCE=.16,DAILY_LIMIT=2,AWAY_MS=MINUTE;
 const KEPT=Object.freeze({
  minutes:["ほんとに来た。","ちょうど、何か思いついたところ。","来たね。えーと、何だっけ。"],
  afternoon:["午後だね。来たね。","午後になったから、しゃべる。"],
  evening:["夕方だね。来たね。","夕方の猫だよ。"],
  tomorrow:["昨日言ったとおり、別の話をするよ。","来たね。昨日の続きは、ないよ。"]
 });
 const pick=(a,random)=>a[Math.min(a.length-1,Math.floor(random()*a.length))];
 const at=(now,days,hour)=>{const d=new Date(now);return new Date(d.getFullYear(),d.getMonth(),d.getDate()+days,hour).getTime();};
 const sameDay=(a,b)=>new Date(a).toDateString()===new Date(b).toDateString();
 // Every line names a time that is still ahead, and the window it is good for.
 function offers(now,theme=null){
  const hour=new Date(now).getHours(),list=[];
  if(hour>=5&&hour<11)list.push({when:"afternoon",from:at(now,0,12),until:at(now,0,17),texts:["午後に、また話しかけてみて。","続きは、午後になったら言う。"]});
  if(hour>=12&&hour<16)list.push({when:"evening",from:at(now,0,17),until:at(now,0,22),texts:["夕方に、また話しかけてみて。","夕方になったら、また何か言うよ。"]});
  if(hour>=17||theme)list.push({when:"tomorrow",from:at(now,1,0),until:at(now,2,0),texts:["明日は、別の話をするよ。",...(theme?[theme,theme,theme]:["また明日。話は変えておく。"])]});
  if(hour>=5&&hour<23)for(const n of MINUTES)list.push({when:"minutes",from:now+n*MINUTE,until:now+n*MINUTE+HOUR,texts:[n+"分後に、また来てね。",n+"分くらいしたら、何か思い出すと思う。"]});
  return list;
 }
 function early(promise,now){
  const left=Math.max(1,Math.ceil((promise.from-now)/MINUTE));
  if(promise.when==="minutes")return "まだだよ。あと"+left+"分くらい。";
  if(promise.when==="afternoon")return "まだ午前だよ。";
  if(promise.when==="evening")return "まだ夕方じゃないよ。";
  return null;
 }
 function create({events=[],clock=Date.now,random=Math.random,fresh=()=>true,teaser=()=>null}={}){
  const made=events.filter(e=>e?.meta?.kind==="next_visit"&&Number.isFinite(e.meta.from)&&Number.isFinite(e.meta.until));
  const last=made.at(-1),closed=last&&events.some(e=>e?.meta?.kind==="next_visit_kept"&&e.at>=last.at);
  let open=last&&!closed?{when:last.meta.when,from:last.meta.from,until:last.meta.until}:null;
  let said=0,offered=false,warned=false,lastTouch=events.at(-1)?.at??null;
  const today=()=>made.filter(e=>sameDay(e.at,clock())).length;
  // Called for each touch. Early arrival is answered only after really being away.
  function touch(){
   const now=clock(),away=lastTouch===null||now-lastTouch>=AWAY_MS;lastTouch=now;
   if(!open)return null;
   if(now>open.until){open=null;return null;}
   if(now>=open.from){const lines=KEPT[open.when]||KEPT.minutes,when=open.when;open=null;return {text:pick(lines,random),meta:{kind:"next_visit_kept",when}};}
   if(!away||warned)return null;
   const text=early(open,now);if(!text)return null;
   warned=true;return {text,meta:{kind:"next_visit_early",when:open.when}};
  }
  // first: during the first visits only tomorrow is mentioned, never "in ten minutes".
  function offer({mood="normal",burst=false,first=false}={}){
   said++;
   if(offered||open||burst||mood==="quiet"||said<=MIN_SPOKEN||today()>=DAILY_LIMIT||random()>=CHANCE)return null;
   const now=clock(),all=offers(now,teaser(now)).filter(x=>!first||x.when==="tomorrow");if(!all.length)return null;
   // The part of the day first, then minutes: half and half when both exist.
   const named=all.filter(x=>x.when!=="minutes"),timed=all.filter(x=>x.when==="minutes");
   const o=pick(named.length&&(!timed.length||random()<.5)?named:timed,random),texts=o.texts.filter(fresh);
   if(!texts.length)return null;
   const meta={kind:"next_visit",when:o.when,from:o.from,until:o.until};
   offered=true;warned=false;open={when:o.when,from:o.from,until:o.until};made.push({at:now,meta});
   return {text:pick(texts,random),meta};
  }
  return {touch,offer,get open(){return open?{...open}:null;}};
 }
 return Object.freeze({MINUTES,MIN_SPOKEN,CHANCE,DAILY_LIMIT,KEPT,offers,early,create});
})();
if(typeof module!=="undefined")module.exports=CAT_NEXT_VISIT;
