/* Things worth hearing, in one breath. Each line shortens a sourced entry of
   knowledge-data.js (same id, never more than that entry says), so the magnifying
   glass can open the full note and its source. No DOM, storage or network. */
const CAT_TRIVIA=(()=>{
 const parse=(text,prefix)=>Object.freeze(text.trim().split("\n").map(row=>{const i=row.indexOf("|");return Object.freeze({id:"knowledge:"+prefix+row.slice(0,i).trim(),text:row.slice(i+1).trim()});}));
 const FACTS=Object.freeze([...parse(`
nature-secondary-rainbow|二重の虹はね、外側の虹だけ、色の順番が逆なんだよ。
nature-sunset-red|夕焼けが赤いのは、青い光が、とちゅうで散らばってしまうからだよ。
nature-cloud-floating|雲も、本当は落ちてるんだって。1秒に1センチくらい。
nature-fog-ground-cloud|霧って、地面についた雲なんだよ。
nature-typhoon-yamaneko|台風の名前に「ヤマネコ」があるんだよ。日本が出した名前だって。
nature-meteor-shower-dust|流れ星の群れは、彗星が落としていった、ちりなんだって。
nature-comet-two-tails|彗星のしっぽは、2種類あるんだよ。どっちも太陽と反対にのびる。
nature-comet-dirty-snowball|彗星は、よごれた雪だるまみたいなものなんだって。
nature-venus-phases|金星も、月みたいに満ち欠けするんだよ。
nature-saturn-ring-particles|土星の輪は、板じゃないんだよ。氷のつぶが、たくさん回ってるんだ。
nature-galileo-saturn-ears|ガリレオには、土星が3つ並んだ星に見えたんだって。輪だとは、わからなかった。
nature-cat-night-vision|猫はね、人の6分の1くらいの光でも見えるんだよ。
nature-cat-ears|猫の耳を動かす筋肉は、30くらいあるんだって。
nature-cat-nose-print|猫の鼻のもようは、一匹ずつちがうんだって。指紋みたいでしょ。
nature-cat-sweet|猫はね、甘い味がわからないんだよ。ケーキ、興味ないな。
nature-bee-dance|ミツバチは、8の字に踊って、花の場所を仲間に教えるんだよ。
nature-bee-queen|女王バチと働きバチは、同じ卵から生まれるんだよ。ちがうのは、ごはん。
nature-cicada-life|セミの中には、17年も土の中にいるのがいるんだって。
nature-crow-brain|カラスには、道具を作って使う種類がいるんだよ。
nature-penguin-flipper|ペンギンは、水の中で羽ばたいてるんだよ。
nature-firefly-light|ホタルの光は、ほとんど熱くないんだって。
nature-ant-trail|アリの行列は、においの道をたどってるんだよ。
nature-spider-silk|クモの糸は、体の中では、どろどろなんだって。
nature-dolphin-sleep|イルカは、脳を半分ずつ眠らせるんだよ。
nature-octopus-hearts|タコにはね、心臓が3つあるんだよ。
nature-jellyfish-water|クラゲには、脳も心臓もないんだよ。体は、ほとんど水。
nature-giraffe-neck|キリンの首の骨は、人と同じ7個なんだよ。
nature-sakura-kyumin-daha|桜は、冬の寒さで目を覚ますんだよ。
nature-take-seicho|竹は、1日で1メートル以上のびたことがあるんだって。
nature-matsubokkuri|松ぼっくりは、ぬれると閉じて、乾くと開くんだよ。
nature-sugi-kafun|スギの雄花はね、米粒くらいの一つに、花粉が40万個も入ってるんだって。
nature-hone-no-kazu|人の骨は、200個くらいあるんだよ。
nature-nou-omosa|人の脳は、木綿豆腐くらいの柔らかさなんだって。
nature-mouten|人の目には、見えない点が一つずつあるんだよ。盲点っていうんだ。
nature-tsume-nobiru|人の爪は、1日に0.1ミリくらいのびるんだって。
nature-yume-riyuu|夢を見る理由はね、まだ、はっきりわかってないんだよ。
culture-nekojita|「猫舌」って言葉は、江戸時代にはもうあったんだよ。
culture-abura-wo-uru|「油を売る」はね、髪の油を売る人が、お客と長話をしたことから来てるんだよ。
culture-donburi-kanjo|「どんぶり勘定」のどんぶりは、うつわじゃないんだって。お金を入れる袋のほう。
culture-silk-road-name|「シルクロード」は、昔の人の呼び名じゃないんだよ。19世紀に付いた名前。
culture-hiragana-seiritsu|ひらがなは、漢字をくずして、くずして、できたんだよ。
culture-katakana-seiritsu|カタカナは、漢字の一部分なんだよ。
culture-edo-machibikeshi-iroha|江戸の火消し「いろは」の組にはね、「へ」と「ら」と「ひ」がなかったんだって。
culture-rosetta-stone|ロゼッタ石には、同じ文が3種類の文字で書いてあるんだよ。それが手がかりで、読めたんだ。
culture-khufu-pyramid|クフ王のピラミッドは、方角のずれが、1度の10分の1もないんだって。
culture-ancient-olympics|大昔のオリンピックは、神さまのおまつりだったんだよ。
culture-urashima-taro-emaki|昔の絵巻の浦島太郎はね、最後に鶴になるんだよ。
culture-orion-scorpius|オリオン座とさそり座は、同じ空に出てこないんだよ。
culture-tokyo-skytree-634|スカイツリーの634メートルは、「むさし」って読めるから選ばれたんだよ。
culture-matsumoto-tenshu-goju-rokkai|松本城はね、外からは5階に見えて、中に入ると6階なんだよ。
culture-komainu-to-shishi|神社の狛犬は、もとは、片方が獅子なんだよ。口を開けてるほう。
culture-railway-opening-1872|日本で最初の鉄道は、新橋から横浜まで、53分だったんだって。
culture-wright-flyer|ライト兄弟の最初の飛行は、12秒だったんだよ。
culture-traffic-light-blue|青信号はね、最初は、法律でも「緑色」だったんだよ。
culture-ino-tadataka|伊能忠敬は、50歳から勉強して、日本中を歩いて地図を作ったんだよ。
life-011|まな板の「まな」はね、魚のことなんだよ。いい板だ。
life-010|「包丁」は、もともと料理をする人のことだったんだって。
life-021|昔のおふろは、お湯じゃなくて、蒸し風呂だったんだって。
life-020|昔は、ふすまも「障子」の仲間だったんだって。
life-sm05|アメンボはね、水の表面をへこませて、その上に立ってるんだよ。
life-sm06|湖は、上から凍るんだよ。4度の水がいちばん重いから。
life-sm08|鉄が冷たく感じるのは、手の熱を速くうばうからだよ。木と同じ温度でもね。
life-sm10|磁石を半分に折ると、N極とS極がある磁石が、2つできるんだよ。
life-sm11|月に行くとね、体重が6分の1になるんだよ。
life-sm16|ボールの上に三角形をかくと、角をたして180度より大きくなるんだよ。
life-sm18|23人いると、同じ誕生日の二人がいる確率は、半分をこえるんだって。
life-sm23|6は、1と2と3で割れて、たしても6。こういう数を「完全数」っていうんだよ。
life-sm24|3つの扉の一つが当たり。はずれを一つ見せられたら、選び直すほうが当たりやすいんだって。
life-piano-name|ピアノはね、「弱い音も強い音も出せる」っていう長い名前を、短くしたものなんだよ。
life-doremi|ドレミはね、昔の歌の、ひと区切りごとの、最初の音からできたんだよ。
life-camera-obscura|「カメラ」は、小さな穴から景色をうつす、暗い箱の名前から来てるんだって。
life-sumo-shizumemono|相撲の土俵にはね、するめと昆布が埋めてあるんだよ。
life-trump-suits|トランプのスペードはね、もとは剣なんだって。
life-kite-ika-tako|たこあげの「たこ」はね、昔、関西では「いか」だったんだって。
life-murasaki|昔、紫は、位の高い人の色だったんだよ。
life-aizome|藍で染めた布は、最初は黄緑で、空気にふれると青くなるんだよ。
broad-basketball|最初のバスケットボールは、桃のかごをゴールにしたんだって。
broad-ekiden|日本で最初の駅伝は、京都から東京まで、3日かけて走ったんだよ。
broad-janken|じゃんけんの前にはね、蛙と蛇となめくじで勝負する遊びがあったんだって。
broad-marathon|マラソンが42.195キロなのは、王女さまの希望で長くなったから、といわれてるんだよ。
broad-byou-teigi|1秒の長さはね、今は、原子で決めてるんだよ。
broad-meter-yurai|1メートルは、もともと、地球の大きさから決めたんだよ。
broad-kanji-ookina-kazu|兆の次は、京。1万倍になるたびに、名前が変わるんだよ。
broad-nihon-shima-kazu|日本の島は、数え直したら14125もあったんだって。前は6852。
broad-gesshoku-aka|月食の月が赤いのは、地球の空気を通った光が、とどくからなんだよ。
broad-hokkyokusei-saisha|北極星は、ずっと同じ星じゃないんだよ。いつか、ベガのあたりに交代する。
broad-kou-nen|「光年」は、時間じゃなくて、距離なんだよ。
broad-uruudoshi|2100年は、4で割れるのに、うるう年じゃないんだって。
broad-asagao|アサガオは、朝の光じゃなくて、暗い時間の長さで咲くんだよ。
broad-somei-yoshino|ソメイヨシノは、みんなクローンなんだって。だから、いっせいに咲く。
broad-tanpopo|タンポポはね、花が終わると一度寝て、また起きて、綿毛を飛ばすんだよ。
broad-moso-bamboo|66年以上かかって、いっせいに花を咲かせた竹があるんだって。
broad-coin-hole|五円玉の穴は、ほかのお金と見分けるためなんだよ。
broad-meiji-kaireki|明治5年はね、12月3日が、いきなり次の年の1月1日になったんだよ。
broad-ichimatsu|「市松模様」は、歌舞伎役者の名前なんだよ。
broad-kinpaku|金箔は、1ミリの1万分の1くらいまで、うすくなるんだって。
broad-arigatou|「ありがとう」はね、もとは「めったにない」っていう意味なんだよ。
broad-sayounara|「さようなら」は、「それならば」っていう意味の言葉だったんだよ。
broad-ohayou|「おはよう」は、「早いですね」っていう声かけだったんだって。
broad-kokuji-touge|「峠」っていう漢字は、日本で作られたんだよ。
broad-dog-nose|犬の鼻がぬれてるのは、においをつかまえるためなんだって。
broad-owl-neck|フクロウの首は、270度も回るんだよ。首の骨が14個ある。
broad-taste|「からい」はね、味じゃなくて、痛みの仲間なんだって。
broad-umami|「うま味」を見つけたのは日本の人だよ。昆布のだしから見つけたんだって。
broad-jitensha|最初の自転車には、ペダルがなかったんだよ。足で地面をけって進む。
broad-instant-ramen|インスタントラーメンはね、天ぷらを見て思いついたんだって。
broad-shusei-tape|修正テープは、カセットテープから思いついたんだって。
broad-tomato|トマトは、日本に来たころ、食べずに眺めるものだったんだって。
broad-hikyaku|手紙を走って運ぶ「飛脚」は、郵便が始まって、なくなったんだよ。
broad-asanoha|麻の葉もようを子どもの服に使ったのは、麻がまっすぐ育つからだって。
`,"trivia-"),...parse(`
seahorse-male-pouch|タツノオトシゴはね、お父さんのおなかで卵を守るんだよ。
kumanomi-sex-change|クマノミは、メスがいなくなると、オスがメスに変わるんだよ。
flatfish-eye-migration|ヒラメの目は、赤ちゃんのときは両側にあるんだよ。大きくなると、片側に引っこす。
unagi-mariana-spawning|ウナギの卵が海で見つかったのは、2009年なんだって。それまで、なぞだった。
lungfish-air-breathing|泥の中で、空気を吸って眠る魚がいるんだよ。肺魚っていうんだ。
electric-eel-voltage|デンキウナギは、800ボルトくらいの電気を出すんだって。さわらない。
namazu-e|江戸時代の人は、地震はナマズのせいだと思ってたんだよ。
buri-shusseuo|ブリはね、大きくなるたびに名前が変わるんだよ。ワカシ、イナダ、ワラサ、ブリ。
`,"")]);
 const THINKERS=parse(`
thales|タレスは、星を見て歩いて、井戸に落ちたんだって。いちばん古いころの哲学者。
heraclitus|ヘラクレイトスは、同じ川には二度入れない、と考えたんだって。水は流れていくから。
democritus|デモクリトスはね、世界は、目に見えない小さなつぶでできている、と考えたんだよ。
socrates|ソクラテスは、「知らないことを、知っている」のが大事だと考えた人だよ。
plato|プラトンは、わたしたちは洞窟の壁の影だけを見ているのかも、と考えたんだよ。
aristotle|アリストテレスは、哲学者なのに、生き物もたくさん調べたんだよ。
diogenes|ディオゲネスは、昼間に明かりを持って、「正直な人を探している」と言ったんだって。
epicurus|エピクロスは、チーズがあれば、ごちそうだと言ったんだって。気が合う。
zeno-citium|ゼノンは、船が沈んで財産をなくしてから、哲学を始めたんだって。
epictetus|エピクテトスは、自分で変えられることと、変えられないことを分けよう、と言ったんだよ。
marcus-aurelius|マルクス・アウレリウスは、皇帝なのに、自分あてのノートを書いていたんだよ。
pyrrho|ピュロンは、嵐の船で、平気でごはんを食べる豚を見習おう、と言ったんだって。
augustine|アウグスティヌスは、子どものころ梨を盗んだことを、おとなになって、長い本に書いたんだよ。
aquinas|トマス・アクィナスは、学生のころ「物言わぬ牛」と呼ばれていたんだって。
ockham|オッカムのかみそり。説明に、いらないものは切り落とそう、という考え方だよ。
descartes|デカルトは、全部を疑ってみたんだよ。でも、疑っている自分は、いる。
spinoza|スピノザは、レンズをみがいて暮らしながら、世界のことを考えたんだよ。
locke|ロックは、生まれたばかりの心は、白い紙みたいなものだと考えたんだよ。
hume|ヒュームは、明日も太陽がのぼることは、りくつだけでは証明できない、と考えたんだよ。
rousseau|ルソーは、人は自由に生まれたのに、どこでも鎖につながれている、と書いたんだよ。
kant|カントの散歩は、毎日同じ時刻。町の人が、それで時計を合わせたんだって。
schopenhauer|ショーペンハウアーは、人生は、ほしい気持ちと退屈の間をゆれている、と考えたんだよ。
kierkegaard|キルケゴールは、人生は、後ろを見ないとわからないけど、前を見て生きるものだと書いたんだよ。
mill|ミルは、ほかの人を傷つけないなら、自由にしていい、と考えたんだよ。
nietzsche|ニーチェはね、同じ人生が何度もくり返すとしても、「いい」と言えるか、と問いかけたんだよ。
russell|ラッセルは、哲学者なのに、ノーベル文学賞をもらったんだよ。
wittgenstein|ウィトゲンシュタインは、言葉にできないことは、黙っているしかない、と書いたんだよ。……。
popper|ポパーは、間違いだと確かめられるものが科学だ、と考えたんだよ。
sartre|サルトルは、ノーベル文学賞を断ったんだよ。
arendt|アーレントは、考えるのをやめると、大きな悪いことに手を貸してしまう、と言ったんだよ。
weil|シモーヌ・ヴェイユは、注意するとは、心を開いて待つことだ、と考えたんだよ。
saussure|ソシュールは、「ねこ」という音と猫の間に、決まった理由はない、と考えたんだよ。約束なんだ。
zhuangzi-hao-fish|荘子は、魚が楽しそうだと言って、「魚じゃないのに、なぜわかる」と聞かれたんだよ。
`,"");
 const byKind={fact:FACTS,thinker:THINKERS};
 // The cat's own aside from the same entry may follow; half the time it just stops.
 function utterance(kind,{random=Math.random,fresh=()=>true,comment=()=>null}={}){
  const list=byKind[kind].filter(x=>fresh(x.text));if(!list.length)return null;
  const x=list[Math.min(list.length-1,Math.floor(random()*list.length))],meta={kind:"trivia",trivia:kind,knowledgeId:x.id};
  const aside=random()<.45?comment(x.id):null;
  return {next:x.text,meta,follow:aside&&fresh(aside)?[{text:aside,meta:{...meta,kind:"trivia_comment"}}]:[]};
 }
 return Object.freeze({FACTS,THINKERS,utterance});
})();
if(typeof module!=="undefined")module.exports=CAT_TRIVIA;
if(typeof globalThis!=="undefined")globalThis.CAT_TRIVIA=CAT_TRIVIA;
