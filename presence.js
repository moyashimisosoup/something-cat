/* Pulling the empty space stretches the cat; once in a while it is very far, or very near.
   Decisions and wording only: no DOM, storage or network dependency. */
const CAT_PRESENCE=(()=>{
 const pick=(a,random)=>a[Math.min(a.length-1,Math.floor(random()*a.length))];
 const PULL_LINES=Object.freeze({
  down:["のびた。","のびーる。","……長くなった。","下のほうが、すーすーする。","もとに戻るよ、ちゃんと。","足、そんなに長くないよ。"],
  up:["ちぢんだ。","……低い。","つぶれてないよ。","小さいほうが、箱に入れる。","押された。","まるくなった。"],
  many:["まだやるの。","のびたり、ちぢんだり、忙しい。","おもちじゃないんだけど。","そろそろ、普通の長さでいたい。"],
  enough:["もう、のびない。","……知らない。","この長さで、決まり。"],
  resting:["……のび……。","……むにゃ……ひっぱらない……。"]
 });
 // A pull counts from START px; the shape follows the hand and gets harder to move.
 const START=8,SPEAK=48,MEMORY_MS=20000,MANY=4,ENOUGH=7;
 function shape(dy,{strength=1}={}){
  if(!Number.isFinite(dy)||Math.abs(dy)<START)return null;
  const down=dy>0,amount=(1-Math.exp(-(Math.abs(dy)-START)/150))*strength;
  return down?{side:"down",x:1-.06*amount,y:1+.24*amount}:{side:"up",x:1+.09*amount,y:1-.22*amount};
 }
 function createPull({clock=Date.now,random=Math.random,fresh=()=>true}={}){
  let times=[];
  const recent=()=>{const now=clock();times=times.filter(t=>now-t>=0&&now-t<=MEMORY_MS);return times.length;};
  return {
   shape:(dy,{resting=false}={})=>shape(dy,{strength:resting?.35:recent()>=ENOUGH-1?.25:1}),
   release(dy,{resting=false}={}){
    if(!Number.isFinite(dy)||Math.abs(dy)<SPEAK)return null;
    times.push(clock());const n=recent();
    if(resting)return random()<.4?{text:pick(PULL_LINES.resting,random),kind:"rest_pull"}:null;
    const name=n>=ENOUGH?"enough":n>=MANY?"many":dy>0?"down":"up",list=PULL_LINES[name].filter(fresh);
    return list.length?{text:pick(list,random),kind:"pull",tone:name}:null;
   }
  };
 }
 // Two fingers. The page itself grows when they open; at its smallest, the cat shrinks instead.
 const PINCH_LINES=Object.freeze({
  bigger:["大きくなった？","近くで見たいの？","毛、数えないでね。","おっきい猫だよ。","ひげまで見てる。"],
  smaller:["小さくなった。","……ちっちゃい。","豆みたいになった。","小さくても、猫だよ。"],
  back:["もとの大きさ。","見おわった？","このくらいで、いいよ。"],
  many:["大きいのか小さいのか、決めて。","目がまわる。","……酔いそう。"]
 });
 const PINCH_SPEAK=1.18;
 const pinchShape=ratio=>{if(!(ratio>0)||ratio>.95)return null;const s=1-.45*(1-Math.exp(-(1/ratio-1/.95)*1.4));return {x:s,y:s};};
 function createPinch({clock=Date.now,random=Math.random,fresh=()=>true}={}){
  let times=[];
  return {
   release(ratio,{resting=false,back=false}={}){
    if(!(ratio>0)||!Number.isFinite(ratio)||(ratio<PINCH_SPEAK&&ratio>1/PINCH_SPEAK))return null;
    const now=clock();times=times.filter(t=>now-t>=0&&now-t<=MEMORY_MS);times.push(now);
    if(resting)return null;
    const tone=times.length>MANY?"many":back?"back":ratio>1?"bigger":"smaller",list=PINCH_LINES[tone].filter(fresh);
    return list.length?{text:pick(list,random),kind:"pinch",tone}:null;
   }
  };
 }
 const AWAY_LINES=Object.freeze({
  farBack:["ただいま。","遠かった。","呼んだ？","あっちには、何もなかった。","声、聞こえてた？"],
  near:["近い。","近いね。","……見えすぎる。","ひげ、当たってない？","鼻息、かかった？"],
  nearBack:["もどる。","このくらいが、ちょうどいい。","……近すぎた。"]
 });
 // What it really says out there. From here, only a few vowels arrive.
 const FAR_TALK=Object.freeze(["おなかすいた","ここ、なにもない","みんな、ちいさいね","ごはん、まだかな","かえりみち、どっち","だれか、いる？","いま、いいこといった","ねこだよ","ひとりごとだよ","ちょっと、さむい","もうすぐ、かえるね","おーい","そっちは、なにしてる？"]);
 const VOWELS=[["ぁ","あかさたなはまやらわがざだばぱゃ"],["ぃ","いきしちにひみりぎじぢびぴ"],["ぅ","うくすつぬふむゆるぐずづぶぷゅっ"],["ぇ","えけせてねへめれげぜでべぺ"],["ぉ","おこそとのほもよろをごぞどぼぽょー"],["ん","ん"]];
 function faint(line){
  const heard=[...line].map(c=>VOWELS.find(v=>v[1].includes(c))?.[0]).filter(Boolean).filter((_,i)=>i%2===0).slice(0,4);
  return "……"+heard.join("…")+"……";
 }
 const FAR_ASK=Object.freeze(["今言ってたの、聞こえた？","さっきの、聞こえた？","あっちで言ってたこと、わかった？"]);
 // Rare on purpose: some touches first, then a small chance, and a long pause between two.
 const RULES=Object.freeze({minTouches:8,touchChance:.03,idleChance:.05,pauseMs:5*60000,far:[27000,40000],echo:.75,near:[7000,11000]});
 function createDistance({clock=Date.now,random=Math.random,fresh=()=>true,schedule=setTimeout,unschedule=clearTimeout,allowed=()=>true,move=()=>{},say=()=>{},pace=()=>1}={}){
  let spoken=[];
  let where="home",touches=0,last=-Infinity,knocks=0,timers=[];
  const later=(f,ms)=>timers.push(schedule(f,ms));
  const clear=()=>{timers.forEach(unschedule);timers=[];};
  const line=name=>{const all=AWAY_LINES[name],list=all.filter(fresh);return pick(list.length?list:all,random);};
  function call(){const rest=FAR_TALK.filter(x=>!spoken.includes(x)),text=pick(rest.length?rest:FAR_TALK,random);spoken.push(text);say(faint(text),{kind:"distance",place:"far"});}
  function home({quiet=false}={}){
   if(where==="home")return;
   const from=where;clear();where="home";last=clock();move("home",{quiet});
   if(quiet)return;
   const last_=spoken.at(-1);
   if(from==="far"&&last_&&random()<RULES.echo){
    const ask=pick(FAR_ASK,random);
    later(()=>say(ask,{kind:"distance",place:"home"}),1300);
    later(()=>say("「"+last_+"」って、言ったんだよ。",{kind:"distance",place:"home",after:ask}),1300+3800*Math.min(3,pace()));
   }else later(()=>say(line(from+"Back"),{kind:"distance",place:"home"}),1300);
  }
  function go(place){
   if(where!=="home"||!["far","near"].includes(place)||!allowed())return false;
   clear();where=place;knocks=0;spoken=[];move(place,{});
   if(place==="far")for(const at of [3200,11000,19000])later(call,at);
   else later(()=>say(line("near"),{kind:"distance",place}),900);
   const [a,b]=RULES[place];later(home,a+Math.floor(random()*(b-a)));
   return true;
  }
  const maybe=chance=>where==="home"&&clock()-last>=RULES.pauseMs&&random()<chance&&go(random()<.6?"far":"near");
  return {
   go,home,get where(){return where;},
   counted(){touches++;return touches>=RULES.minTouches&&maybe(RULES.touchChance);},
   idle(){return touches>=RULES.minTouches&&maybe(RULES.idleChance);},
   // From far away it answers the first call without moving, and comes back on the second.
   touch(){
    if(where==="home")return false;
    if(where==="far"&&++knocks<2){call();return true;}
    home();return true;
   }
  };
 }
 return Object.freeze({PULL_LINES,FAR_TALK,FAR_ASK,faint,PINCH_LINES,PINCH_SPEAK,pinchShape,createPinch,AWAY_LINES,RULES,START,SPEAK,shape,createPull,createDistance});
})();
if(typeof module!=="undefined")module.exports=CAT_PRESENCE;
