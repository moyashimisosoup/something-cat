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
  far:["……ぉ……","……ゃ………","……ぁ……ぃ……","…………ぅ","………ん……ぉ……","……ぃ…………ょ"],
  farBack:["ただいま。","遠かった。","呼んだ？","あっちには、何もなかった。","声、聞こえてた？"],
  near:["近い。","近いね。","……見えすぎる。","ひげ、当たってない？","鼻息、かかった？"],
  nearBack:["もどる。","このくらいが、ちょうどいい。","……近すぎた。"]
 });
 // Rare on purpose: some touches first, then a small chance, and a long pause between two.
 const RULES=Object.freeze({minTouches:12,touchChance:.015,idleChance:.05,pauseMs:8*60000,far:[22000,38000],near:[7000,11000]});
 function createDistance({clock=Date.now,random=Math.random,fresh=()=>true,schedule=setTimeout,unschedule=clearTimeout,allowed=()=>true,move=()=>{},say=()=>{}}={}){
  let where="home",touches=0,last=-Infinity,knocks=0,timers=[];
  const later=(f,ms)=>timers.push(schedule(f,ms));
  const clear=()=>{timers.forEach(unschedule);timers=[];};
  const line=name=>{const all=AWAY_LINES[name],list=name==="far"?all:all.filter(fresh);return pick(list.length?list:all,random);};
  function home({quiet=false}={}){
   if(where==="home")return;
   const from=where;clear();where="home";last=clock();move("home",{quiet});
   if(!quiet)later(()=>{if(where==="home")say(line(from+"Back"),{kind:"distance",place:"home"});},1300);
  }
  function go(place){
   if(where!=="home"||!["far","near"].includes(place)||!allowed())return false;
   clear();where=place;knocks=0;move(place,{});
   later(()=>say(line(place),{kind:"distance",place}),place==="far"?3200:900);
   if(place==="far")later(()=>say(line("far"),{kind:"distance",place}),12000);
   const [a,b]=RULES[place];later(home,a+Math.floor(random()*(b-a)));
   return true;
  }
  const maybe=chance=>where==="home"&&clock()-last>=RULES.pauseMs&&random()<chance&&go(random()<.6?"far":"near");
  return {
   go,home,get where(){return where;},
   counted(){touches++;return touches>=RULES.minTouches&&maybe(RULES.touchChance);},
   idle(){return touches>=RULES.minTouches&&maybe(RULES.idleChance);},
   // A hand on the cat brings it back. Calling from the empty space takes two tries.
   touch({direct=true}={}){
    if(where==="home")return false;
    if(!direct&&where==="far"&&++knocks<2){say(line("far"),{kind:"distance",place:"far"});return true;}
    home();return true;
   }
  };
 }
 return Object.freeze({PULL_LINES,PINCH_LINES,PINCH_SPEAK,pinchShape,createPinch,AWAY_LINES,RULES,START,SPEAK,shape,createPull,createDistance});
})();
if(typeof module!=="undefined")module.exports=CAT_PRESENCE;
