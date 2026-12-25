/* Optional reading aid for the cat's speech: furigana, or everything in hiragana.
   The dictionary (reading-data.js) is fetched only after someone turns it on.
   Words without a confirmed reading are left without furigana, never guessed. */
const CAT_READING=(()=>{
 const KEY="something-cat.reading.v1";
 // level: kanji taught up to that school year stay bare; 7 = the regular-use list.
 const MODES=Object.freeze([
  {id:"off",label:"なし"},{id:"kana",label:"ぜんぶ ひらがな"},
  {id:"g1",label:"小1",level:1},{id:"g2",label:"小2",level:2},{id:"g3",label:"小3",level:3},
  {id:"g4",label:"小4",level:4},{id:"g5",label:"小5",level:5},{id:"g6",label:"小6",level:6},
  {id:"joyo",label:"常用漢字",level:7}
 ]);
 const HAN="々〆ヶ一-龠㐀-䶿\\uF900-\\uFAFF\\u{20000}-\\u{2FA1F}";
 const isHan=new RegExp("["+HAN+"]","u"),runs=new RegExp("["+HAN+"]+|[^"+HAN+"]+","gu");
 const hira=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
 const half=s=>s.replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0));
 const mode=id=>MODES.find(m=>m.id===id)||MODES[0];

 // Readings that follow a number written in digits.
 const DAYS={1:"ついたち",2:"ふつか",3:"みっか",4:"よっか",5:"いつか",6:"むいか",7:"なのか",8:"ようか",9:"ここのか",10:"とおか",14:"じゅうよっか",20:"はつか",24:"にじゅうよっか"};
 const COUNTERS=Object.freeze({
  "世紀":"せいき","時間":"じかん","週間":"しゅうかん","箇所":"かしょ","か所":"かしょ","文字":"もじ","単位":"たんい","種類":"しゅるい","切れ":"きれ","番目":"ばんめ","年代":"ねんだい","角形":"かくけい","大陸":"たいりく","周年":"しゅうねん",
  "年":"ねん","時":"じ","秒":"びょう","号":"ごう","種":"しゅ","億":"おく","万":"まん","兆":"ちょう","千":"せん","百":"ひゃく","群":"ぐん","個":"こ","回":"かい","割":"わり","倍":"ばい","章":"しょう","部":"ぶ","字":"じ","組":"くみ","隻":"せき","行":"ぎょう","度":"ど","歳":"さい","基":"き","色":"しょく","乗":"じょう","台":"だい","品":"しな","畳":"じょう","枚":"まい","対":"つい","名":"めい","桁":"けた","島":"とう","段":"だん","話":"わ","粒":"つぶ","番":"ばん","校":"こう","尺":"しゃく","寸":"すん","点":"てん","冊":"さつ","円":"えん","代":"だい","週":"しゅう","県":"けん","羽":"わ","句":"く","首":"しゅ","作":"さく","匹":"ひき","本":"ほん","杯":"はい","歩":"ほ","分":"ふん","余":"よ","位":"い","巻":"かん","頭":"とう"
 });
 // Only straight after another counter: 7日間, 2度目, 3年前, 5分後.
 const AFTER=Object.freeze({"間":"かん","目":"め","前":"まえ","後":"ご","余":"よ","末":"まつ"});
 function soundChange(unit,number,rest,previous){
  const n=Number(number.replace(/,/g,"")),d=/\./.test(number)?NaN:n===0?0:n%10,small=[1,6,8].includes(d)||(d===0&&n>0);
  if(unit==="分"){if(previous==="割")return "ぶ";if(/^の/.test(rest))return "ぶん";return small||d===3||d===4?"ぷん":"ふん";}
  // 2.1万本, 3億匹: the big number just before decides, not the last digit.
  if(/^[万億兆]$/.test(previous||"")){const big=previous==="万";if(unit==="本")return big?"ぼん":"ほん";if(unit==="匹")return big?"びき":"ひき";}
  if(unit==="匹")return d===3?"びき":small?"ぴき":"ひき";
  if(unit==="本")return d===3?"ぼん":small?"ぽん":"ほん";
  if(unit==="杯")return d===3?"ばい":small?"ぱい":"はい";
  if(unit==="歩")return d===3||small?"ぽ":"ほ";
  return COUNTERS[unit];
 }
 const counterKeys=Object.keys(COUNTERS).sort((a,b)=>b.length-a.length);

 // entries: "見出し/よみ|…". An empty reading marks a word that stays bare.
 function parse(text){
  const byHead=new Map();
  for(const row of text.split("|")){
   const at=row.indexOf("/");if(at<1)continue;
   const word=row.slice(0,at),head=word.charCodeAt(0);
   let bucket=byHead.get(head);if(!bucket)byHead.set(head,bucket=new Map());
   bucket.set(word,row.slice(at+1));bucket.longest=Math.max(bucket.longest||0,word.length);
  }
  return byHead;
 }
 // 打ち上げ/うちあげ -> 打(う) ち 上(あ) げ
 function align(word,reading){
  const parts=word.match(runs)||[];
  if(!reading)return parts.map(text=>({text,ruby:null}));
  const m=hira(reading).match(new RegExp("^"+parts.map(p=>isHan.test(p)?"(.+?)":"("+hira(p).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")").join("")+"$","u"));
  return parts.map((text,i)=>({text,ruby:m&&isHan.test(text)?m[i+1]:null}));
 }
 // Longest dictionary match from the left; digits take their counter with them.
 function analyse(text,words){
  const out=[];let i=0;
  const plain=s=>{const p=out[out.length-1];if(p&&!p.start&&p.ruby===null)p.text+=s;else out.push({text:s,ruby:null});};
  const lookup=at=>{
   const bucket=words.get(text.charCodeAt(at));if(!bucket)return null;
   for(let n=Math.min(bucket.longest,text.length-at);n>0;n--){const word=text.slice(at,at+n);if(bucket.has(word))return {word,reading:bucket.get(word)};}
   return null;
  };
  while(i<text.length){
   const number=/^[0-9０-９]+(?:[.,][0-9０-９]+)*/.exec(text.slice(i));
   if(number){
    const raw=number[0],value=half(raw),from=i;i+=raw.length;
    const rest=text.slice(i),before=text.slice(0,from);
    if(/^日/.test(rest)&&DAYS[value]&&!(value==="1"&&!/月$/.test(before))){out.push({text:raw+"日",ruby:DAYS[value],start:true});i++;if(/^間/.test(text.slice(i))){out.push({text:"間",ruby:"かん"});i++;}continue;}
    if(/^人/.test(rest)&&(value==="1"||value==="2")){out.push({text:raw+"人",ruby:value==="1"?"ひとり":"ふたり",start:true});i++;continue;}
    plain(raw);
    let previous=/割$/.test(before)?"割":null;
    for(;;){
     const tail=text.slice(i);let unit=null,ruby=null;
     if(/^[かヶカ]月/.test(tail)){unit=tail.slice(0,2);plain(tail[0]);out.push({text:"月",ruby:"げつ"});i+=2;previous=unit;continue;}
     if(previous&&AFTER[tail[0]]){unit=tail[0];ruby=AFTER[unit];}
     else if(/^日/.test(tail)){unit="日";ruby="にち";}
     else if(/^月/.test(tail)){unit="月";ruby="がつ";}
     else if(/^人/.test(tail)){unit="人";ruby="にん";}
     else if(!previous||/^[万億兆千百余割]$/.test(previous)){unit=counterKeys.find(k=>tail.startsWith(k))||null;if(unit)ruby=soundChange(unit,value,tail.slice(unit.length),previous);}
     else if(tail[0]==="分"){unit="分";ruby="ぶん";}
     if(!unit)break;
     for(const p of align(unit,ruby))out.push(p);
     i+=unit.length;previous=unit;
    }
    continue;
   }
   const hit=lookup(i);
   if(hit){align(hit.word,hit.reading).forEach((p,n)=>{if(p.ruby===null&&!isHan.test(p.text)&&n)plain(p.text);else out.push(n?p:{...p,start:true});});i+=hit.word.length;continue;}
   const c=String.fromCodePoint(text.codePointAt(i));plain(c);i+=c.length;
  }
  return out;
 }
 const GAP="\u00a0";
 const gradeMaps=new WeakMap();
 function gradeOf(char,data){
  let map=gradeMaps.get(data);
  if(!map){map=new Map();data.grades.forEach((s,i)=>{for(const c of s)map.set(c,i+1);});gradeMaps.set(data,map);}
  return char==="々"||!isHan.test(char)?0:map.get(char)||99;
 }
 /* What to draw: [{text,ruby}]. In furigana modes the texts join to the original line.
    In kana mode a space goes before each converted word, as in a picture book. */
 function layout(text,id,data,{phrases=false}={}){
  const m=mode(id);if(!data||m.id==="off"||!text)return [{text,ruby:null}];
  const parts=analyse(text,data.words);
  if(m.id!=="kana")return parts.map(p=>({text:p.text,ruby:p.ruby&&[...p.text].some(c=>gradeOf(c,data)>m.level)?p.ruby:null}));
  let line="",afterWord=false;
  for(const p of parts){
   const kanji=p.ruby!==null||isHan.test(p.text);
   let shown=p.ruby??p.text;
   if(p.ruby===null)shown=shown.replace(/([ぁ-んー]{2})(?=[ァ-ヺ]{2})/g,"$1"+GAP);
   if(kanji&&!afterWord&&!/^[座語圏系製]/.test(p.text)&&/[ぁ-んァ-ヺー]$/u.test(line)&&!/(?:^|[^ぁ-ん])[おご]$/u.test(line)&&p.start)line+=GAP;
   line+=shown;afterWord=kanji;
  }
  // A poem keeps its own spaces apart from the added ones, so its phrases can be told.
  return [{text:hira(phrases?line:line.replaceAll(GAP," ")),ruby:null}];
 }
 function create({storage=null,load=()=>Promise.reject(new Error("no data")),onChange=()=>{}}={}){
  let id="off",data=null,loading=null;
  try{id=mode(storage?.getItem(KEY)).id;}catch{}
  function ready(){
   if(id==="off"||data)return Promise.resolve(!!data);
   if(!loading)loading=load().then(d=>{data={grades:d.grades,words:parse(d.words)};return true;},()=>{loading=null;return false;});
   return loading;
  }
  return {
   get mode(){return id;},get label(){return mode(id).label;},ready,
   set(next){id=mode(next).id;try{if(id==="off")storage?.removeItem(KEY);else storage?.setItem(KEY,id);}catch{}
    return ready().then(ok=>{onChange(id,ok);return ok;});},
   layout:(text,options)=>layout(text,id,data,options),
   // Hiragana and primary-school furigana are read slowly: their lines stay five times as long.
   get pace(){return id==="kana"||mode(id).level<=6?5:1;},
   // Which explanations suit the reader; null outside the settings for children.
   get band(){const {level}=mode(id);return id==="kana"||level<=2?"low":level<=4?"mid":level<=6?"high":null;},
   // 調 is taught in the third year.
   get plainLabels(){return id==="kana"||mode(id).level<3;}
  };
 }
 return Object.freeze({KEY,MODES,parse,align,analyse,layout,create,isHan,hira});
})();
if(typeof module!=="undefined")module.exports=CAT_READING;
if(typeof globalThis!=="undefined")globalThis.CAT_READING=CAT_READING;
