/* How big is that, in dried bonito? Turns the measured size of a story into a count of
   things a cat knows (two times in three) or of things people know. Every count is
   computed here from one table of rough sizes, and the glass shows the sum. */
const CAT_MEASURES=(()=>{
 const rows=text=>text.trim().split("\n").map(line=>line.trim().split("|"));
 const pick=(list,random)=>list[Math.floor(random()*list.length)];
 // id|name|counter|length cm|weight g|area cm2|years. A blank means: not used for that.
 // Rough sizes of ordinary ones; makers, breeds and seasons differ.
 const CAT=rows(`
katsuobushi|かつおぶし|本|20|200||
matatabi|またたびの実|個|2.5|3||
kanikama|カニカマ|本|8|10||
sasami|ささみ|本|15|50||
kibble|ドライフード|粒|1|0.3|1|
paw|肉球のあと|個|3||9|
tail|猫のしっぽ|本|30|||
whisker|猫のヒゲ|本|6|||
foxtail|猫じゃらし|本|50|2||
cat|猫|匹|46|4000||
loaf|香箱ずわりの猫|匹||4000|900|
newborn|生まれたての子猫|匹|12|100||
niboshi|煮干し|匹|5|1||
aji|アジ|匹|20|120||
sanma|サンマ|匹|30|150||
sashimi|マグロのさしみ|切れ|5|12||
can|猫缶|個|3|70||
yarn|毛糸玉|個|8|50||
box|段ボール箱|個|30|400|1200|
scratcher|爪とぎ|枚|45|500|1000|
tower|キャットタワー|台|150|15000||
mouse|ネズミのおもちゃ|匹|6|8||
bell|首輪の鈴|個|1|2||
cushion|座布団|枚|55|1500|3200|
bed|猫のベッド|台|45|600|1600|
litter|猫砂|袋|40|5000||
life|猫の一生|回||||16
nine|猫の九つの命|回||||144
kitten|子猫の時代|回||||1
 `);
 // The same columns, then the directions it suits: u up, d down, a along. "倍" compares instead of counting.
 const PLAIN=rows(`
fuji|富士山|倍|377600||||ud
skytree|東京スカイツリー|倍|63400||||ud
tokyo-tower|東京タワー|倍|33300||||ud
daibutsu|奈良の大仏さま|倍|1500||||u
biwako-depth|琵琶湖の一番深いところ|倍|10400||||d
shinkansen|16両の新幹線|本|40000|700000000|||a
pool|25メートルプール|個|2500||||a
marathon|マラソン|回|4219500||||a
earth|地球一周|回|4000000000||||a
yen|一円玉|枚|2|1|||uda
postcard|はがき|枚|14.8||||uda
dome|東京ドーム|個|||467550000||
biwako|琵琶湖|個|||6692600000000||
soccer|サッカー場|個|||71400000||
elephant|アフリカゾウ|頭||6000000|||
rice|10キロのお米|袋||10000|||
human|人の一生|回||||80|
edo|江戸時代|回||||265|
 `);
 const unit=plain=>([id,name,counter,length,weight,area,years,way])=>Object.freeze({id,name,counter,length:+length||0,weight:+weight||0,area:+area||0,years:+years||0,way:way||"uda",plain});
 const UNITS=Object.freeze([...CAT.map(unit(false)),...PLAIN.map(unit(true))]);
 // story id|what is measured|dimension|amount in that unit (m, kg, m2, years)|direction|units its own words already use
 const DIMENSIONS=Object.freeze({m:["length",100],kg:["weight",1000],m2:["area",10000],y:["years",1]});
 const AMOUNTS=new Map(rows(`
wonder:baikal|深さ|m|1700|d|
wonder:mauna-kea|高さ|m|10210|u|
wonder:challenger-deep|深さ|m|10935|d|
wonder:machu-picchu|高さ|m|2430|u|
wonder:angel-falls|高さ|m|979|u|tokyo-tower
wonder:olympus-mons|高さ|m|25000|u|
wonder:victoria-falls|滝の幅|m|1700|a|
wonder:dofuchi|幅|m|9.93|a|
wonder:bumblebee-bat|長さ|m|0.03|a|
wonder:longest-cat|長さ|m|1.23|a|
wonder:arctic-tern|一年の旅の長さ|m|70900000|a|
wonder:shortest-flight|長さ|m|2740|a|
wonder:grand-canal|長さ|m|2000000|a|
wonder:wieliczka|トンネルの長さ|m|300000|a|
wonder:qanat|長さ|m|13000|a|
wonder:statue-of-unity|高さ|m|182|u|daibutsu
wonder:chenab|高さ|m|359|u|
wonder:hiyoriyama|高さ|m|3|u|
wonder:butsubutsu|長さ|m|13.5|a|
wonder:mawsynram|雨の深さ|m|11.87|d|
wonder:blue-whale|重さ|kg|150000||
wonder:hercules-liger|重さ|kg|418||
wonder:sahara-amazon|砂の重さ|kg|27700000000||
wonder:uyuni|広さ|m2|10582000000||
wonder:great-barrier-reef|広さ|m2|348000000000||
wonder:pando|広さ|m2|430000||
wonder:humongous-fungus|広さ|m2|9600000||
wonder:nasca|広さ|m2|450000000||
wonder:vatican|広さ|m2|440000||
wonder:thimmamma|広さ|m2|19000||soccer
wonder:methuselah|長さ|y|4855||
wonder:gobekli-tepe|長さ|y|11600||
wonder:cordilleras|長さ|y|2000||
wonder:horyuji|長さ|y|1300||
wonder:keiunkan|長さ|y|1300||
wonder:shibam|長さ|y|500||
wonder:oldest-cat|長さ|y|38||
wonder:cyprus-cat|長さ|y|9500||
wonder:sulawesi-hand|長さ|y|67800||
wonder:bone-flute|長さ|y|35000||
wonder:ea-nasir|長さ|y|3770||
wonder:oldest-university|長さ|y|1160||
wonder:botin|長さ|y|300||
wonder:schonbrunn-zoo|長さ|y|270||
wonder:bakken|長さ|y|440||
wonder:sri-maha-bodhi|長さ|y|2300||
wonder:jikji|長さ|y|650||
wonder:caral|長さ|y|5000||
wonder:thingvellir|長さ|y|1100||
wonder:budj-bim|長さ|y|6600||
wonder:odai-yamamoto|長さ|y|15000||
wonder:fuhonsen|長さ|y|1340||
wonder:hyakumanto|長さ|y|1250||
wonder:ujigami|長さ|y|960||
wonder:kojiki|長さ|y|1310||
wonder:kongo-gumi|長さ|y|1450||
culture:manden-charter|長さ|y|800||
 `).map(([id,label,dimension,value,way,skip])=>[id,Object.freeze({id,label,dimension,value:+value,way,skip:Object.freeze(skip?skip.split(","):[])})]));
 const CAT_SHARE=2/3,LEAST=1.5,MOST=1e13;
 // Two figures are plenty for rough sizes: 8500, 1.2万, 3.5億.
 function number(n){
  const digits=n<10?Math.round(n*10)/10:Number(n.toPrecision(2));
  for(const [size,name] of [[1e12,"兆"],[1e8,"億"],[1e4,"万"]])if(digits>=size)return Number((digits/size).toPrecision(2))+name;
  return String(digits);
 }
 const countOf=(amount,u)=>{const [field,scale]=DIMENSIONS[amount.dimension];return u[field]?amount.value*scale/u[field]:0;};
 function candidates(id,plain){
  const amount=AMOUNTS.get(id);if(!amount)return [];
  return UNITS.filter(u=>{if(u.plain!==plain||amount.skip.includes(u.id)||amount.way&&!u.way.includes(amount.way))return false;const n=countOf(amount,u);return n>=LEAST&&n<MOST;});
 }
 function phrase(amount,u,random=Math.random){
  const n=number(countOf(amount,u)),count=n+u.counter;
  if(amount.dimension==="y")return pick([u.name+"を、"+n+"回くり返したくらい、昔だよ。",u.name+"でいうと、"+n+"回ぶんだよ。"],amount.id==="wonder:oldest-cat"?()=>.9:random);
  if(u.counter==="倍")return u.name+"と比べると、"+count+"くらいの"+amount.label+"だよ。";
  const tall=u.counter==="匹"?"をたてにならべると、":"をたてにつなぐと、",joined={u:tall,d:tall,a:"をまっすぐならべると、"}[amount.way]||(amount.dimension==="m2"?"をしきつめると、":"を集めると、");
  return u.name+(u.plain?"でいうと、":pick(["でいうと、",joined],random))+count+"ぶんの"+amount.label+"だよ。";
 }
 function compare(id,{random=Math.random,fresh=()=>true}={}){
  if(!AMOUNTS.has(id))return null;
  const plain=random()>=CAT_SHARE;let list=candidates(id,plain);if(!list.length)list=candidates(id,!plain);if(!list.length)return null;
  const u=pick(list,random),text=phrase(AMOUNTS.get(id),u,random);
  return fresh(text)?{text,measure:u.id}:null;
 }
 const plainNumber=n=>n.toLocaleString("ja-JP",{maximumFractionDigits:2});
 function size(value,dimension){
  if(dimension==="m")return value>=10000?plainNumber(value/1000)+"キロメートル":value<1?plainNumber(value*100)+"センチ":plainNumber(value)+"メートル";
  if(dimension==="kg")return value>=1000?plainNumber(value/1000)+"トン":value<1?plainNumber(value*1000)+"グラム":plainNumber(value)+"キロ";
  if(dimension==="m2")return value>=1e6?plainNumber(value/1e6)+"平方キロメートル":value<.5?plainNumber(value*1e4)+"平方センチ":plainNumber(value)+"平方メートル";
  return plainNumber(value)+"年";
 }
 // The sum behind the line, for the magnifying glass.
 function explain(id,measure){
  const amount=AMOUNTS.get(id),u=UNITS.find(x=>x.id===measure);if(!amount||!u)return null;
  const [field,scale]=DIMENSIONS[amount.dimension],each=size(u[field]/scale,amount.dimension),count=number(countOf(amount,u));
  return {label:u.name+"で比べる",category:u.plain?"大きさ比べ":"猫のものさし",
   note:"比べたもの："+size(amount.value,amount.dimension)+"\n"+u.name+"："+each+"\n割り算すると、約"+count+u.counter+"。\n\n"+(u.plain?"":"大きさは、ふつうのものを思いうかべた、おおよその値です。"),search:u.name+(amount.dimension==="kg"?" 重さ":amount.dimension==="y"?" 年数":" 大きさ")};
 }
 return Object.freeze({UNITS,AMOUNTS,CAT_SHARE,number,countOf,candidates,phrase,compare,explain});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=CAT_MEASURES;else globalThis.CAT_MEASURES=CAT_MEASURES;
