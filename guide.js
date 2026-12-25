/* A word before or after what the cat says: what is coming, and, in the reading modes for
   children, what a haiku or a philosopher is. Also what it loves (huge) and hates (shrinking).
   Decisions and wording only: no DOM, storage or network dependency. */
const CAT_GUIDE=(()=>{
 const pick=(a,random)=>a[Math.min(a.length-1,Math.floor(random()*a.length))];
 // say: for everyone. easy: for every child. low (to year 2), mid (3-4), high (5-6): added by year.
 const TOPICS=Object.freeze({
  haiku:{say:["俳句、よむよ。","今から俳句をよみます。","一句、できた。","俳句って、知ってる？"],
   easy:["俳句ってね、五・七・五の音でつくる、短い詩だよ。","俳句にはね、季節の言葉をひとつ入れるんだよ。"],
   low:["俳句はね、ゆびで音をかぞえながらつくるんだよ。"],mid:["俳句に入れる季節の言葉を、季語っていうんだよ。"],high:["俳句は、俳諧っていう長い詩の、最初の句から生まれたんだよ。"]},
  senryu:{say:["川柳、いくよ。","川柳を一つ。","川柳って、知ってる？"],
   easy:["川柳はね、俳句と同じ五・七・五だよ。季節の言葉は、なくていいんだ。","川柳はね、くすっとするような、ふだんのことをよむんだよ。"],
   high:["川柳っていう名前はね、江戸時代の柄井川柳っていう人から来ているんだよ。"]},
  tanka:{say:["短歌、よみます。","今から短歌をよむね。","短歌って、知ってる？"],
   easy:["短歌はね、五・七・五・七・七の音でつくる歌だよ。","短歌は、俳句より七・七のぶんだけ長いんだよ。"],
   low:["歌っていっても、メロディーはなくていいんだよ。"],high:["短歌は、千年よりもっと前から、よまれているんだよ。"]},
  waka:{say:["百人一首、いくよ。","昔の歌を、一つ。","百人一首って、知ってる？"],
   easy:["百人一首はね、百人の歌を一つずつ集めたものだよ。","昔の言葉だから、わからなくても、だいじょうぶ。","百人一首は、かるたにもなっているよ。"],
   high:["百人一首は、藤原定家という人が選んだといわれているよ。"]},
  philosopher:{say:["哲学者の話、するね。"],
   easy:["哲学者っていうのはね、「どうして？」をずっと考える人のことだよ。","これから、昔の、すごくよく考えた人の話をするね。"],
   high:["哲学はね、当たり前に見えることを、もう一度考えてみる学問だよ。"]},
  philosophy:{say:[],easy:["ちょっと、むずかしいことを考えるよ。答えは、なくてもいいんだ。","「どうして？」をずっと考えることを、哲学っていうんだよ。"]},
  buddhist:{say:[],easy:["次のは、仏教の言葉だよ。仏教はね、ずっと昔のインドで生まれた教えだよ。"]},
  psychology:{say:[],easy:["心理学の話をするね。心のはたらきを調べる学問だよ。"]},
  proverb:{say:[],easy:["ことわざっていうのはね、昔の人の知恵を、短く言った言葉だよ。","ことわざ、言うよ。"]},
  maxim:{say:[],easy:["格言っていうのはね、大事なことを短く言った言葉だよ。"]},
  world:{say:["よその国のことわざ、言うね。"],easy:["外国にも、ことわざがあるんだよ。言ってみるね。"]},
  story:{say:["昔の話、するね。","こんな話、知ってる？"],
   easy:["昔の話をするね。本当のことも、作り話もあるよ。"],mid:["言い伝えっていうのはね、人から人へ話して伝わったことだよ。"]},
  foreign:{say:["外国の言葉、言うよ。"],easy:["外国の言葉を言うね。どこの国の言葉かな。"]},
  old:{say:["昔の言葉、言うよ。"],easy:["昔の人が使っていた言葉を言うね。"]},
  trivia:{say:["ねえ、知ってる？","これ、知ってた？","ひとつ、教えてあげる。"],easy:["びっくりする話、するね。","ねえねえ、知ってる？"]},
  wonder:{say:["世界の話、するね。","遠いところの話、するよ。","これ、知ってた？"],easy:["世界の、すごいところの話をするね。","遠い国の話だよ。行ったことは、ないんだけど。"],mid:["世界遺産っていうのはね、世界のみんなで守ろうって決めた場所だよ。"]},
  culture:{say:["遠い国の、くらしの話をするね。","大事に受けつがれてきたことの話、するね。"],easy:["いろいろな国の、くらしやお祭りの話をするね。"],mid:["昔から受けついできた習わしを、伝統っていうんだよ。"]},
  creature:{say:["変わった生き物の話、するね。","こんな生き物、知ってる？"],easy:["ふしぎな生き物の話をするね。ほんとうにいるんだよ。"]},
  riddle:{say:["なぞなぞ、いくよ。","問題です。"],easy:["なぞなぞだよ。わかるかな。","なぞなぞ、出すよ。もう一回さわると、答えを言うね。"]},
  season:{say:[],easy:["季節の言葉、言うよ。"],mid:["季語っていうのはね、季節をあらわす言葉のことだよ。"]}
 });
 // Fish stay a surprise beforehand; children hear about the big letters afterwards.
 const FISH_AFTER=Object.freeze(["さかなの名前には、「魚」が入った漢字が多いんだよ。","さかなの漢字には、日本で作られたものもあるんだよ。","今の、さかなの名前だよ。大きかったでしょ。"]);
 function topicOf(meta,{pool=()=>null}={}){
  if(!meta)return null;
  if(meta.kind==="poem_created")return Object.hasOwn(TOPICS,meta.poemKind)?meta.poemKind:null;
  if(meta.kind==="waka_quote")return "waka";
  // A question is its own introduction, and so is the answer that follows it.
  if(meta.kind==="trivia"&&meta.step)return null;
  if(meta.kind==="trivia")return ({thinker:"philosopher",wonder:"wonder",culture:"culture",creature:"creature"})[meta.trivia]||"trivia";
  if(meta.kind==="riddle")return meta.riddle==="question"?"riddle":null;
  if(meta.kind==="anecdote")return "story";
  if(/^world_proverb_(original|explained)$/.test(meta.kind))return "world";
  if(meta.kind==="daily_topic")return pool(meta.dailyTopicId)==="philosophy"?"philosopher":null;
  if(meta.kind==="mood_line")return ["philosophy","buddhist","psychology","proverb","maxim"].includes(meta.mood)?meta.mood:null;
  if(meta.kind==="word"&&["foreign","old","season"].includes(meta.mood))return meta.mood;
  return null;
 }
 const BANDS=["low","mid","high"];
 function explanations(topic,band){
  const t=TOPICS[topic];if(!t||!BANDS.includes(band))return [];
  return [...t.easy,...(t[band]||[])];
 }
 const RATES=Object.freeze({adult:.22,childFirst:.8,child:.4,after:.35,gap:2});
 function create({random=Math.random,pool}={}){
  let quietFor=RATES.gap;const told=new Set(),last=new Map();
  const choose=(key,list)=>{const rest=list.filter(x=>x!==last.get(key)),text=pick(rest.length?rest:list,random);last.set(key,text);return text;};
  return {
   // band: null for the ordinary setting. Returns one short line, or null.
   before(meta,{band=null}={}){
    quietFor++;const topic=topicOf(meta,{pool});if(!topic||quietFor<=RATES.gap)return null;
    const child=BANDS.includes(band),known=told.has(topic);
    if(random()>=(child?(known?RATES.child:RATES.childFirst):RATES.adult))return null;
    const list=child&&(!known||random()<.6)?explanations(topic,band):TOPICS[topic].say;
    if(!list.length)return null;
    told.add(topic);quietFor=0;return choose(topic,list);
   },
   after(meta,{band=null}={}){
    if(!meta)return null;
    if(meta.kind==="taste"){const t=TASTE[meta.taste];return t&&random()<t.chance?choose("taste-"+meta.taste,t.after):null;}
    if(!BANDS.includes(band)||random()>=RATES.after)return null;
    if(meta.kind==="fish_shout")return choose("fish",FISH_AFTER);
    if(meta.kind==="poem_created"&&meta.poemKind==="haiku"&&meta.kigo&&/^(春|夏|秋|冬|新年)$/.test(meta.poemSeason||""))return "今の俳句は、「"+meta.kigo+"」が"+meta.poemSeason+"の言葉だよ。";
    return null;
   }
  };
 }
 const TASTE=Object.freeze({
  like:{chance:.55,words:Object.freeze(["またたび","かつおぶし","ひなたぼっこ","こたつ","にぼし","おやつ","だんボール","ふかふか","ささみ","おひるね"]),
   after:["……言うだけで、うれしい。","好きなものは、大きく言う。","もう一回、言っていい？","よだれは、出てない。"]},
  dislike:{chance:.9,words:Object.freeze(["そうじき","おふろ","びょういん","つめきり","かみなり","るすばん","ドライヤー","くしゃみの音","いそぐこと","ぬれた床"]),
   after:["……自分で言って、嫌な気持ちになった。","言わなきゃよかった。","小さく言ったから、来ないよね。","……今のは、忘れて。","口に出したら、ちぢんだ。"]}
 });
 const styles=new Map([...TASTE.like.words.map(x=>[x,"fish"]),...TASTE.dislike.words.map(x=>[x,"small"])]);
 // Before an answer, now and then: is it really wanted? Nobody can tell how often it will ask.
 const TEASE=Object.freeze({chance:.3,again:.55,most:5,first:Object.freeze(["答えを知りたい？","答え、知りたい？"]),
  more:Object.freeze(["本当に知りたい？","本当に、本当に？","どうしても？","……いいの？","知ったら、もう戻れないよ？","もう少し、考えてみない？"])});
 function tease({random=Math.random,chance=TEASE.chance}={}){
  if(random()>=chance)return [];
  const lines=[pick(TEASE.first,random)],rest=[...TEASE.more];
  while(lines.length<TEASE.most&&random()<TEASE.again){const line=lines.length===1?rest[0]:pick(rest,random);rest.splice(rest.indexOf(line),1);lines.push(line);}
  return lines;
 }
 // The same doubts after a question that has already been put.
 const DOUBTS=Object.freeze({chance:.35,again:.35,most:2,lines:Object.freeze(["本当に知りたい？","……いいの？","どうしても？"])});
 function doubts({random=Math.random}={}){
  const lines=[],rest=[...DOUBTS.lines];let chance=DOUBTS.chance;
  while(lines.length<DOUBTS.most&&random()<chance){const line=pick(rest,random);rest.splice(rest.indexOf(line),1);lines.push(line);chance=DOUBTS.again;}
  return lines;
 }
 const HINTS=Object.freeze({all:["虫眼鏡を押すと、調べられるよ。"],child:["虫眼鏡を押すと、もっとくわしく調べられるよ。"]});
 return Object.freeze({TOPICS,FISH_AFTER,TASTE,TEASE,tease,DOUBTS,doubts,HINTS,RATES,topicOf,explanations,create,style:text=>styles.get(text)||null,taste(random=Math.random){const taste=random()<.5?"like":"dislike";return {next:pick(TASTE[taste].words,random),meta:{kind:"taste",taste},follow:[]};}});
})();
if(typeof module!=="undefined")module.exports=CAT_GUIDE;
if(typeof globalThis!=="undefined")globalThis.CAT_GUIDE=CAT_GUIDE;
