/* Asking the cat for a story by touch. The recipes are easy on purpose: the same
   place five times, or two places in turn. The cat offers them in words, counts
   down while someone tries, and brings them up again when nobody ever has.
   Pure logic: no DOM, storage or network dependency. */
const CAT_REQUESTS=(()=>{
 const same=(id,cards,place,region,times,label,topic,asks)=>({id,cards,regions:region,times,label,topic,asks,how:place+"を続けて"+times+"回、さわってみて。",hint:place+"を続けて"+times+"回さわると、"+topic+"よ。"});
 const turns=(id,cards,places,pair,label,topic,asks)=>({id,cards,pair,times:4,label,topic,asks,how:places.join("、")+"、"+places.join("、")+"って、さわってみて。",hint:places.join("と")+"をかわりばんこに4回さわると、"+topic+"よ。"});
 const COMMANDS=Object.freeze([
  same("ask_trivia",["trivia"],"耳",["ear"],5,"豆知識","豆知識を話す",["びっくりする話、聞きたい？","しゃべってほしい？","いいこと、教えてあげようか。"]),
  same("ask_thinker",["thinker"],"顔",["face"],5,"哲学者の話","昔の哲学者の話をする",["昔の、すごく考えた人の話、聞きたい？","哲学者の話、聞きたい？"]),
  same("ask_waka",["waka"],"おなか",["belly"],5,"百人一首","百人一首をよむ",["百人一首、聞きたい？","昔の歌、聞きたい？"]),
  same("ask_saying",["world"],"前足",["paw"],5,"外国のことわざ","外国のことわざを言う",["外国のことわざ、聞きたい？"]),
  same("ask_many",["wonder","creature","trivia"],"しっぽ",["tail"],10,"三つ続けての話","三つ続けて話す",["たくさん聞きたい？","ずっとしゃべっててほしい？"]),
  turns("ask_wonder",["wonder"],["顔","しっぽ"],["face","tail"],"世界の話","世界のすごいところの話をする",["世界で一番すごいところ、聞きたい？","遠い国の話、聞きたい？","世界の話、聞きたい？"]),
  turns("ask_culture",["culture"],["顔","おなか"],["face","belly"],"くらしとお祭りの話","いろいろな国のくらしの話をする",["遠い国のお祭りの話、聞きたい？","いろいろな国のくらし、知りたい？"]),
  turns("ask_creature",["creature"],["耳","おなか"],["ear","belly"],"変わった生き物の話","変わった生き物の話をする",["変な生き物の話、聞きたい？","ふしぎな生き物、知りたい？"]),
  turns("ask_riddle",["riddle"],["前足","しっぽ"],["paw","tail"],"なぞなぞ","なぞなぞを出す",["なぞなぞ、する？","なぞなぞ、出してほしい？"]),
  turns("ask_story",["story"],["顔","前足"],["face","paw"],"昔の人の話","昔の人の話をする",["昔の人の、変な話、聞きたい？"]),
  turns("ask_poem",["haiku","senryu","tanka"],["耳","しっぽ"],["ear","tail"],"猫の自作","自分で作った歌をよむ",["わたしの作った歌、聞きたい？"]),
  turns("ask_word",["lesson"],["耳","顔"],["ear","face"],"外国の言葉","外国の言葉を言う",["外国の言葉、聞きたい？"]),
  turns("ask_fish",["fish"],["耳","前足"],["ear","paw"],"魚の名前","大きな声で魚の名前を言う",["魚の名前、聞きたい？","大きな声、聞きたい？"])
 ].map(x=>Object.freeze({...x,cards:Object.freeze(x.cards),asks:Object.freeze(x.asks)})));
 const byId=new Map(COMMANDS.map(x=>[x.id,x]));
 const pick=(a,random)=>a[Math.min(a.length-1,Math.floor(random()*a.length))];
 // Counts deliberate, continuous touches. Reading a line between touches breaks the run.
 function createCounter({clock=Date.now,maxGap=3000,settle=4000}={}){
  let run=[],at=-Infinity,deaf=-Infinity;
  const tail=match=>{let n=0;for(let i=run.length-1;i>=0&&match(run[i],n,i);i--)n++;return n;};
  function progress(q){
   if(q.regions)return tail(r=>q.regions.includes(r));
   return tail((r,n,i)=>q.pair.includes(r)&&(n===0||r!==run[i+1]));
  }
  return {
   touch(place,{long=false}={}){
    const region=place==="body"?"belly":place;
    const now=clock();if(now<deaf)return {command:null};
    if(!region||long||now-at>maxGap||now<at)run=[];
    at=now;if(!region||long)return {command:null};
    run.push(region);if(run.length>12)run.shift();
    const done=COMMANDS.filter(q=>progress(q)>=q.times).sort((a,b)=>b.times-a.times)[0];
    if(done){run=[];return {command:done.id};}
    return {command:null};
   },
   left:id=>{const q=byId.get(id);return q?q.times-progress(q):null;},
   // What was asked for is being said: the rest of a flurry does not ask again.
   answered(){run=[];deaf=clock()+settle;},
   reset(){run=[];}
  };
 }
 const REMIND=Object.freeze(["そういえば、まだ何も頼まれたことがないな。","頼んでくれたら、話すんだけどな。","さわり方で、話を選べるんだよ。知ってた？"]);
 const RULES=Object.freeze({first:4,untried:8,tried:22,idle:2,askedMs:90000,secrets:3});
 // used: how often each recipe has ever worked. secrets: hints for the older, harder recipes.
 function createOffers({used=()=>({}),opening=()=>false,secrets=()=>[],clock=Date.now,random=Math.random}={}){
  let since=0,made=0,idles=0,last=null,asked=null,askedAt=-Infinity;
  const total=()=>Object.values(used()).reduce((a,n)=>a+n,0);
  function offer(){
   const counts=used(),sum=total();since=0;made++;
   if(sum>=RULES.secrets&&random()<.35){const list=secrets();if(list.length){const q=pick(list,random);asked=null;return {text:q.hint,id:q.id};}}
   const untried=COMMANDS.filter(q=>!counts[q.id]&&q.id!==last),list=untried.length?untried:COMMANDS.filter(q=>q.id!==last);
   // The two that say what they are for come first.
   const q=sum===0&&made===1?byId.get("ask_trivia"):sum===0&&made===2?byId.get("ask_many"):pick(list,random);
   last=q.id;asked=q.id;askedAt=clock();
   const lead=sum===0&&!opening()&&made===1?pick(REMIND,random):pick(q.asks,random)+"　";
   return {text:lead+q.how,id:q.id};
  }
  return {
   // Called once for each ordinary turn to speak.
   turn(){since++;const sum=total(),wait=made===0&&sum===0?RULES.first:sum===0?RULES.untried:RULES.tried;return since>=wait?offer():null;},
   // Nobody is touching, and no recipe has ever been tried: offer without being touched.
   idle(){if(idles>=RULES.idle||since<1||total()>0)return null;idles++;return offer();},
   done(id){if(asked===id)asked=null;},
   get asked(){return asked&&clock()-askedAt<=RULES.askedMs?asked:null;}
  };
 }
 return Object.freeze({COMMANDS,REMIND,RULES,get:id=>byId.get(id)||null,createCounter,createOffers});
})();
if(typeof module!=="undefined")module.exports=CAT_REQUESTS;
if(typeof globalThis!=="undefined")globalThis.CAT_REQUESTS=CAT_REQUESTS;
