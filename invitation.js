/* Before the first touch of a visit, the cat may move and mumble a little.
   Lines never explain the operation. A touch gets a matching short answer.
   Pure logic: no DOM, storage or network dependency. */
const CAT_INVITATION=(()=>{
 const ANSWER_MS=25000;
 // region: the itchy place. miss is used when another part was touched.
 const LINES=Object.freeze([
  {id:"nothing",first:true,text:"触っても、何も出ないよ。",hit:["ほらね。何も出ない。","出たのは、この声だけ。"]},
  {id:"forgot",first:true,text:"何か言おうとしてたんだけど。",hit:["……忘れた。","えーと。なんだっけ。"]},
  {id:"asleep",first:true,text:"起きてないよ。",hit:["だから、起きてないってば。","寝言だよ。"]},
  {id:"someone",first:true,text:"……今、だれか来た？",hit:["なんだ、手か。","来てた。"]},
  {id:"ear",region:"ear",text:"耳のうしろが、かゆい。",hit:["そう、そこ。","……そこそこ。"],miss:["おしい。耳じゃない。","そこは耳じゃないけど、まあいいや。"]},
  {id:"face",region:"face",text:"ひげのあたりが、むずむずする。",hit:["あ、そこ。","ひげ、直った。"],miss:["そこはひげじゃない。","遠いなあ、ひげ。"]},
  {id:"tail",region:"tail",text:"しっぽの先が、落ち着かない。",hit:["落ち着いた。","そこ、しっぽ。合ってる。"],miss:["しっぽは、もっと端っこ。","そこじゃないけど、落ち着いた。"]},
  {id:"paw",region:"paw",text:"前足に、何かついてる気がする。",hit:["取れた。……気がする。","ついてなかったみたい。"],miss:["前足は、下のほう。","そこには、何もついてない。"]},
  {id:"boxed",text:"今日は、まだ何も言ってない。",hit:["今、言った。","これで言ったことになる。"]},
  {id:"waiting",text:"待ってたわけじゃないよ。",hit:["待ってないってば。","……ちょっとだけ。"]}
 ].map(Object.freeze));
 const EARS=["ear-left","ear-right"];
 const pick=(a,random)=>a[Math.min(a.length-1,Math.floor(random()*a.length))];
 // Quieter as the visitor gets familiar; never more than two lines per page.
 function plan({ever=false,today=false}={},random=Math.random){
  if(!ever)return [{at:1500,clip:pick(EARS,random)},{at:4500,voice:true},{at:13000,clip:"curious"},{at:15000,voice:true}];
  if(!today)return [{at:1500,clip:pick(EARS,random)},...(random()<.6?[{at:6000,voice:true}]:[{at:7000,clip:"soft"}])];
  return random()<.6?[{at:1800,clip:pick([...EARS,"soft"],random)}]:[];
 }
 function choose({ever=false,fresh=()=>true,used=[]}={},random=Math.random){
  const free=LINES.filter(x=>!used.includes(x.id)&&fresh(x.text));
  const firsts=free.filter(x=>x.first);
  const pool=!ever&&firsts.length?firsts:free;
  return pool.length?pick(pool,random):null;
 }
 // Keyboard contact has no position, so it counts as the right place.
 function answer(line,region,random=Math.random){
  if(!line)return null;
  return pick(line.region&&region&&region!==line.region?line.miss:line.hit,random);
 }
 function create({play,say,visitor,fresh=()=>true,allowed=()=>true,clock=Date.now,schedule=setTimeout,unschedule=clearTimeout,random=Math.random}){
  let timers=[],started=false,ended=false,shown=null;const used=[];
  function hush(){ended=true;timers.forEach(unschedule);timers=[];}
  function start(){
   if(started||ended)return;started=true;const who=visitor();
   timers=plan(who,random).map(step=>schedule(()=>{
    if(ended||!allowed(!!step.voice))return;
    if(!step.voice){play(step.clip);return;}
    const line=choose({ever:who.ever,fresh,used},random);
    if(line&&say(line.text)!==false){used.push(line.id);shown={line,at:clock()};}
   },step.at));
  }
  // The first touch ends the invitation and may receive the matching answer.
  function touch(region=null){
   hush();const v=shown;shown=null;
   return v&&clock()-v.at>=0&&clock()-v.at<=ANSWER_MS?{to:v.line.text,text:answer(v.line,region,random)}:null;
  }
  return {start,hush,touch,get waiting(){return started&&!ended;}};
 }
 return Object.freeze({LINES,plan,choose,answer,create});
})();
if(typeof module!=="undefined")module.exports=CAT_INVITATION;
