/* The wide world in one breath: heritage sites, landscapes, record holders, the oldest
   and greatest of many countries, living traditions (told with respect, never as a joke)
   and odd creatures, plus riddles. Every wonder and tradition carries its own note and source, checked on
   2026-12-25, so the magnifying glass can open it. Creatures and half
   of the riddles are shortened from the owner's own app, so they carry no credit line.
   No DOM, storage or network. */
const CAT_WONDERS=(()=>{
 const rows=text=>text.trim().split("\n").map(row=>row.split("|").map(s=>s.trim()));
 const UN="https://whc.unesco.org/en/list/",UNESCO="UNESCO World Heritage Centre",IC="https://ich.unesco.org/en/",ICH="UNESCO Intangible Cultural Heritage";
 // Asked before the telling, now and then: is it wanted? id | question
 const ASKS=new Map(rows(`
baikal|世界で一番深い湖、知りたい？
chimborazo|宇宙に一番近い山、知りたい？
challenger-deep|海の一番深いところ、知りたい？
humongous-fungus|世界で一番大きい生き物、知りたい？
angel-falls|世界で一番高い滝、知りたい？
blue-whale|世界で一番大きい動物、知りたい？
keiunkan|世界で一番古い宿、知りたい？
vatican|世界で一番小さい国、知りたい？
bumblebee-bat|世界で一番小さいコウモリ、知りたい？
longest-cat|世界で一番長いネコ、知りたい？
oldest-cat|世界で一番長生きしたネコ、知りたい？
sulawesi-hand|世界で一番古い手形、知りたい？
ea-nasir|世界で一番古い苦情、知りたい？
oldest-university|世界で一番古い大学、知りたい？
botin|世界で一番古いレストラン、知りたい？
schonbrunn-zoo|世界で一番古い動物園、知りたい？
bakken|世界で一番古い遊園地、知りたい？
salisbury-clock|世界で一番古い時計、知りたい？
dannebrog|世界で一番古い国旗、知りたい？
sri-maha-bodhi|人が植えた、世界で一番古い木、知りたい？
shortest-flight|世界で一番短い空の旅、知りたい？
baldwin-street|世界で一番急な坂道、知りたい？
png-languages|世界で一番、言葉の種類が多い国、知りたい？
france-time|時刻が一番たくさんある国、知りたい？
grand-canal|世界で一番長い運河、知りたい？
saqqara|エジプトで一番古いピラミッド、知りたい？
caral|アメリカ大陸で一番古い町、知りたい？
mawsynram|世界で一番、雨がふる村、知りたい？
bhimbetka|インドで一番古いころの絵、知りたい？
statue-of-unity|世界で一番背の高い銅像、知りたい？
chenab|世界で一番高い鉄道の橋、知りたい？
odai-yamamoto|日本で一番古いころの土器、知りたい？
fuhonsen|日本で一番古いお金、知りたい？
hyakumanto|日本で一番古い印刷物、知りたい？
ujigami|日本で一番古い神社の建物、知りたい？
kojiki|日本で一番古い歴史の本、知りたい？
kongo-gumi|世界で一番古い会社、知りたい？
hiyoriyama|日本で一番低い山、知りたい？
butsubutsu|日本で一番短い川、知りたい？
silbo|口笛で話す島のこと、知りたい？
qeswachaka|草でできたつり橋のこと、知りたい？
root-bridge|生きてる橋のこと、知りたい？
camel-coaxing|ラクダに歌をうたう話、聞きたい？
khoomei|一人で二つの声を出す歌、知りたい？
wayfinding|地図なしで海をわたる人の話、聞きたい？
songkran|タイのお正月のこと、知りたい？
ethiopian-calendar|13か月ある国のこと、知りたい？
finnish-sauna|サウナが330万ある国、知りたい？
book-flood|本を贈りあう夜のこと、知りたい？
`));
 const told=prefix=>([id,title,reading,category,text,catLine,fact,source,reference])=>Object.freeze({id:prefix+":"+id,title,reading,category,text,catLine,fact,source,reference,ask:ASKS.get(id)||null});
 // id | title | reading | category | what the cat says | the cat's aside | note | source | reference
 const WONDERS=rows(`
baikal|バイカル湖|ばいかるこ|世界遺産|世界で一番深い湖はね、深さが1700メートルもあるんだって。|2500万年も、水たまりをやってるんだよ。|シベリア南東部の湖。約2500万年前にできた世界で最も古い湖で、深さは約1700メートルと世界一。凍っていない淡水の約20パーセントがここにある。|${UNESCO}「Lake Baikal」|${UN}754/
chimborazo|チンボラソ山|ちんぼらそさん|世界一|宇宙に一番近い山のてっぺんは、エベレストじゃないんだよ。|地球が、おなかのところで少しふくらんでるからなんだって。|地球は赤道のあたりがふくらんでいるため、地球の中心から測ると、赤道近くにあるエクアドルのチンボラソ山の頂上が最も遠い。海面からの高さではエベレストが一番高い。|NOAA「What is the highest point on Earth as measured from Earth's center?」|https://oceanservice.noaa.gov/facts/highestpoint.html
mauna-kea|マウナケア|まうなけあ|世界一|ハワイには、エベレストより背の高い山があるんだよ。半分より下は、海の中。|足をぬらして立ってるんだね。わたしはやだな。|ハワイのマウナケアは、海底のふもとから測ると1万210メートルを超え、ふもとから頂上までの高さではエベレストを上回る。海の上に出ているのは4207メートル。|NOAA「What is the highest point on Earth as measured from Earth's center?」|https://oceanservice.noaa.gov/facts/highestpoint.html
challenger-deep|チャレンジャー海淵|ちゃれんじゃーかいえん|世界一|海の一番深いところはね、エベレストを入れても、まだ2000メートルたりないんだって。|そこのさかなは、わたしを見たことがないだろうな。|海で最も深い場所は、マリアナ海溝の南の端にあるチャレンジャー海淵で、深さは約1万935メートル。エベレストの高さは8848メートル。|NOAA「How deep is the ocean?」|https://oceanservice.noaa.gov/facts/oceandepth.html
gobekli-tepe|ギョベクリ・テペ|ぎょべくりてぺ|世界遺産|1万年以上前の石の建物が、トルコに残ってるんだよ。畑を始めるころの人が作ったんだって。|お米もパンもないのに、柱から作ったんだね。|トルコ南東部の遺跡。紀元前9600年から8200年ごろ、狩りと採集で暮らす人々が巨大な石の囲いを建てた。T字形の柱は高いもので5.5メートルある。儀式に使われたと考えられている。|${UNESCO}「Göbekli Tepe」|${UN}1572/
cordilleras|フィリピンの棚田|ふぃりぴんのたなだ|世界遺産|フィリピンの山には、2000年も前から続く、階段みたいな田んぼがあるんだよ。|段々があると、とびのりたくなるね。|フィリピン・コルディリェーラの棚田群。山の斜面に沿って作られた田で、この地域の棚田の技術はおよそ2000年、ほとんど変わらずに受け継がれてきた。|${UNESCO}「Rice Terraces of the Philippine Cordilleras」|${UN}722/
machu-picchu|マチュ・ピチュ|まちゅぴちゅ|世界遺産|雲の近くの山の上に、石の町があるんだよ。高さは2430メートル。マチュ・ピチュっていうの。|高いところに住みたい気持ちは、よくわかる。|ペルーの山中、標高2430メートルにあるインカ帝国の都市の遺跡。まわりは熱帯の山の森に囲まれている。|${UNESCO}「Historic Sanctuary of Machu Picchu」|${UN}274/
moving-rocks|動く石|うごくいし|世界の絶景|砂漠に、ひとりで動く石があるんだよ。だれも見てないうちに、長い足あとがついてるの。|犯人は、うすい氷と、弱い風だったんだって。|アメリカのデスバレーにあるレーストラック・プラヤ。夜に凍った薄い氷の板が、弱い風に押されて石を動かし、ぬれた泥に跡を残す。研究者が動く場面を直接観察し、2014年に発表した。|National Park Service「Mystery Solved」|https://www.nps.gov/deva/learn/news/racetrack.htm
pando|パンド|ぱんど|世界一|4万本の森なのに、じつは全部で1本の木、っていう森がアメリカにあるんだよ。|根っこが、ひとつなんだって。大家族より、もっと近い。|ユタ州のアメリカヤマナラシの森「パンド」。4万本を超える幹は同じ遺伝子を持ち、1つの生き物とされる。広さは約43ヘクタールで、世界最大級の生物と考えられている。|USDA Forest Service「Pando」|https://www.fs.usda.gov/r04/fishlake/recreation/explore-forest/pando
humongous-fungus|オニナラタケの仲間|おにならたけのなかま|世界一|世界で一番大きい生き物は、クジラじゃなくて、きのこかもしれないんだって。|ほとんど土の中にいるから、だれも気づかなかったの。|アメリカ・オレゴン州の森の地下に広がるナラタケの仲間。1つの個体が約9.6平方キロメートルに広がり、重さで見て世界最大の生物とする見方がある。|USDA Forest Service「Humongous Fungus」|https://www.fs.usda.gov/sites/nfs/files/r06/malheur/publication/Humongus%20Fungus.pdf
giants-causeway|ジャイアンツ・コーズウェー|じゃいあんつこーずうぇー|世界遺産|海べに、六角形の石の柱が、4万本もならんでるところがあるよ。だれも作ってないのに。|溶岩が冷えて、ひとりでにわれたんだって。きちょうめんな溶岩だ。|北アイルランドの海岸。約6000万年前の火山活動で流れた溶岩が冷えて割れ、多角形の玄武岩の柱がおよそ4万本並んでいる。|${UNESCO}「Giant's Causeway and Causeway Coast」|${UN}369/
uyuni|ウユニ塩湖|うゆにえんこ|世界の絶景|ウユニ塩湖はね、広いのに、でこぼこが40センチもないんだって。空がうつるわけだよ。|人工衛星が、ものさし代わりに使うんだよ。|ボリビアにある世界最大の塩の平原。広さは約1万582平方キロメートルあるが、岩の島を除くと高低差は40センチに満たない。平らで明るいため、人工衛星の測定器の調整にも使われる。|NASA「Salar de Uyuni」「Topography of the Flattest Surface on Earth」|https://science.nasa.gov/earth/earth-observatory/salar-de-uyuni-bolivia-6096/
polar-desert|極地の砂漠|きょくちのさばく|世界一|世界で一番広い砂漠は、サハラじゃなくて、氷の国にあるっていう数え方があるよ。|雨も雪も、ほとんどふらないから、砂漠なんだって。|1年に降る雨や雪が250ミリに満たない土地を砂漠と呼ぶと、最も広いのは南極などの極地になる。暑い砂漠の中ではサハラが最も広い。|WMO「Desertification」|https://youth.wmo.int/en/impacts/desertification
blue-whale|シロナガスクジラ|しろながすくじら|世界一|今までで一番大きい動物は、恐竜じゃないんだよ。今も海にいる、シロナガスクジラ。|心臓だけで、わたしより重いんだって。くらべないでほしい。|シロナガスクジラは、これまでに知られている中で最大の動物。体長は最大で約33メートル、体重は約150トンに達する。心臓は約180キロという記録がある。|NOAA Fisheries「Blue Whale」|https://www.fisheries.noaa.gov/species/blue-whale
greenland-shark|ニシオンデンザメ|にしおんでんざめ|世界一|江戸時代に生まれたサメが、まだ泳いでるかもしれないんだって。|272年より長く生きるんだよ。誕生日、わすれてそう。|北の海にすむニシオンデンザメは、背骨のある動物の中で最も長生きとされる。調べられた最大の個体の年齢は272年から512年の間と見積もられた。|NOAA「How long do Greenland sharks live?」|https://oceanservice.noaa.gov/facts/greenland-shark.html
horyuji|法隆寺|ほうりゅうじ|世界遺産|1300年も前に木で建てた建物が、奈良にまだ立ってるんだよ。法隆寺っていうの。|つめをといだら、たぶん、すごく怒られる。|奈良県の法隆寺には、7世紀末から8世紀初めに建てられた建物があり、現存する世界最古級の木造建築とされる。1993年に世界遺産になった。|${UNESCO}「法隆寺地域の仏教建造物」|https://whc.unesco.org/ja/list/660
angel-falls|エンジェルフォール|えんじぇるふぉーる|世界一|世界で一番高い滝はね、979メートルもあるんだよ。東京タワーを三つ重ねたくらい。|落ちてるとちゅうで、考えごとができそう。|ベネズエラのカナイマ国立公園にあるエンジェルフォールは、落差979メートルで世界一高い滝とされる。東京タワーの高さは333メートル。|${UNESCO}「Canaima National Park」|${UN}701/
whale-valley|クジラの谷|くじらのたに|世界遺産|エジプトの砂漠には、クジラの骨がたくさんあるんだよ。しかも、足があるの。|昔は海だったし、クジラは昔、歩いてたんだって。|エジプトの砂漠にあるワディ・アル・ヒタン。約4000万年前のクジラの化石が数百体見つかり、後ろ足が残っているものもある。クジラが陸の動物から変わっていったことを示している。|${UNESCO}「Wadi Al-Hitan (Whale Valley)」|${UN}1186/
venice|ベネチア|べねちあ|世界遺産|ベネチアの町はね、118の小さい島の上にのってるんだよ。|おさんぽが、ずっと橋だ。|イタリアの都市。5世紀に始まり、118の小さな島に広がった。町全体が潟の水に浮かんでいるように見える。|${UNESCO}「Venice and its Lagoon」|${UN}394/
great-barrier-reef|グレート・バリア・リーフ|ぐれーとばりありーふ|世界遺産|オーストラリアの海に、日本と同じくらい広いサンゴの海があるんだよ。|さかなが1500種類。ごちそう……じゃなくて、きれいだね。|世界最大のサンゴ礁の集まり。範囲は約34万8000平方キロメートルで、日本の国土に近い広さがある。サンゴ約400種、魚1500種以上がすむ。|${UNESCO}「Great Barrier Reef」|${UN}154
cappadocia|カッパドキアの地下都市|かっぱどきあのちかとし|世界遺産|トルコには、敵からかくれるための、地面の下の町があるんだよ。|かくれるのに、町ごと作るなんて。気が合いそう。|トルコのカッパドキアには、やわらかい岩を掘って作った教会や村、カイマクルやデリンクユなどの地下都市がある。人々が外敵から身を守る場所として使った。|${UNESCO}「Göreme National Park and the Rock Sites of Cappadocia」|${UN}357/
socotra|ソコトラ島|そことらとう|世界遺産|ソコトラ島の草や木は、三つに一つが、世界でそこにしか生えてないんだって。|かさみたいな形の木もあるよ。リュウケツジュっていうの。|イエメンの島々。植物825種のうち307種、約37パーセントが固有種で、は虫類は約90パーセントが固有種。傘のような形のリュウケツジュの林で知られる。|${UNESCO}「Socotra Archipelago」|${UN}1263/
vostok|ボストーク基地|ぼすとーくきち|世界一|世界で一番寒かった日はね、南極で、マイナス89.2度だったんだよ。|こたつの中で聞いても、寒い話だ。|気温の世界最低記録は、1983年7月21日に南極のボストーク基地で観測されたマイナス89.2度。|WMO「Lowest Temperature: -89.2°C」|https://wmo.int/asu-map?map=Temp_020
death-valley|デスバレーの暑さ|ですばれーのあつさ|世界一|世界で一番暑かった日は、56.7度だって。おふろより、ずっと熱い空気なの。|わたしなら、床にひろがって、うごかない。|気温の世界最高記録は、1913年7月10日にアメリカ・カリフォルニア州のファーニスクリークで観測された56.7度。古い記録なので、正しさを調べ直す声もある。|WMO「Weather and Climate Extremes」|https://public.wmo.int/sites/default/files/2025-07/Table_Records_25Jul2025.pdf
maracaibo|マラカイボ湖の雷|まらかいぼこのかみなり|世界一|一年のうち300日くらい、雷が光る湖があるんだよ。ベネズエラのマラカイボ湖。|わたしは、引っこします。|人工衛星の観測で、世界で最も雷が集中する場所とされた。1年に平均297日雷が発生し、多くは夜に起こる。山からの風が湖の暖かく湿った空気の上に集まるため。|NASA「Earth's New Lightning Capital Revealed」|https://www.nasa.gov/missions/trmm/earths-new-lightning-capital-revealed/
blood-falls|血の滝|ちのたき|世界の絶景|南極には、まっ赤な滝があるんだよ。血の滝っていうの。ほんとうは、鉄の色。|水がさびてるんだって。よかった、けがじゃなくて。|南極のテイラー氷河から流れ出る赤い塩水。氷の下に閉じこめられた水に鉄がとけていて、空気に触れると赤くなる。1911年に見つかった。|NASA「Blood Falls」|https://www.nasa.gov/mission_pages/IPY/multimedia/ipyimg_20081009.html
methuselah|メトシェラ|めとしぇら|世界一|4800年以上も生きてる木があるんだよ。場所は、ないしょなんだって。|みんなが会いに行くと、木がつかれちゃうからだよ。|アメリカ・カリフォルニア州の山に生えるイガゴヨウマツの仲間で、年輪から約4855歳とされる。踏み荒らしなどを防ぐため、正確な場所は公表されていない。|National Geographic「Hiking to "See" Methuselah」|https://www.nationalgeographic.com/adventure/article/methuselah-worlds-oldest-tree
olympus-mons|オリンポス山|おりんぽすさん|宇宙で一番|火星にはね、エベレストの三倍くらい高い火山があるんだよ。|広すぎて、のぼってるのに、坂だと気づかないかもね。|火星のオリンポス山は、太陽系で知られている最大の火山。高さは約25キロメートル、ふもとの直径は約600キロメートルある。高さの数値は資料によって差がある。|NASA「Mars: Facts」|https://science.nasa.gov/mars/facts/
son-doong|ソンドン洞窟|そんどんどうくつ|世界一|世界で一番大きい洞窟の中には、森があるんだよ。ベトナムのソンドン洞窟。|天井に穴があいて、日が入るんだって。ひなたぼっこもできる。|ベトナムのフォンニャ・ケバン国立公園にある、世界最大とされる洞窟。天井が崩れたところから光が入り、中に木が育っている。|Atlas Obscura「Hang Son Doong」|https://atlasobscura.com/places/hang-son-doong
mont-saint-michel|モン・サン・ミッシェル|もんさんみっしぇる|世界遺産|海がみちてくると、島になるお城みたいな教会があるんだよ。フランスのモン・サン・ミッシェル。|帰りそびれたら、とまっていけばいいのにね。|フランスの岩の小島に建つ修道院。まわりの砂地は潮の満ち引きがとても大きく、大潮のときの差は十数メートルになる。|${UNESCO}「Mont-Saint-Michel and its Bay」|${UN}80/
nasca|ナスカの地上絵|なすかのちじょうえ|世界遺産|ナスカの地上絵はね、空からでないと、形がよくわからないんだよ。かいた人は、空を飛べないのに。|それでも、かいたんだね。えらいなあ。|ペルーの乾いた大地に、紀元前500年から紀元500年ごろに描かれた線と絵。約450平方キロメートルに広がる。空を飛ぶ乗り物のない時代のもので、目的は今も謎が多い。|${UNESCO}「Lines and Geoglyphs of Nasca and Palpa」|${UN}700/
sahara-amazon|海をわたる砂|うみをわたるすな|地球の不思議|サハラ砂漠の砂が、海をわたって、アマゾンの森の栄養になってるんだよ。|砂漠と森は、文通してるみたいなものだね。|NASAの衛星の観測では、毎年平均約2770万トンのサハラの砂ぼこりがアマゾンの流域に降る。そこに含まれるリンは年に約2万2000トンで、雨で流れて失われる分とほぼ同じ。|NASA「NASA Satellite Reveals How Much Saharan Dust Feeds Amazon's Plants」|https://www.nasa.gov/centers-and-facilities/goddard/nasa-satellite-reveals-how-much-saharan-dust-feeds-amazons-plants/
coober-pedy|クーバーペディ|くーばーぺでぃ|変わった町|暑すぎて、みんなが地面の下に家を作った町が、オーストラリアにあるんだよ。|教会も、ホテルも、地下にあるんだって。|南オーストラリア州の、宝石オパールの町。夏は40度を超えることがあり、住民のおよそ半分が、採掘の穴を元にした地下の家で暮らしている。|Smithsonian Magazine「Unearthing Coober Pedy」|https://www.smithsonianmag.com/travel/unearthing-coober-pedy-australias-hidden-city-180958162/
arctic-tern|キョクアジサシ|きょくあじさし|世界一|毎年、北極と南極を行ったり来たりする鳥がいるんだよ。一年で7万キロも飛ぶの。|わたしは今日、窓まで行ってきた。|キョクアジサシは、動物の中で最も長い渡りをする。小さな記録装置で調べたところ、1年の移動は平均約7万900キロメートルだった。|National Geographic「World's Longest Migration Found」|https://www.nationalgeographic.com/news/2010/1/100111-worlds-longest-migration-arctic-tern-bird/
surtsey|スルツェイ島|するつぇいとう|世界遺産|1963年に、海からぽこっと生まれた島があるんだよ。人は、かってに入れないの。|草や虫が、どうやってお引っこししてくるか、見守ってるんだって。|アイスランドの南の沖で、1963年から1967年の海底火山の噴火でできた島。生まれたときから保護され、何もない土地に生き物がすみつく様子が研究されている。|${UNESCO}「Surtsey」|${UN}1267/
victoria-falls|ビクトリアの滝|びくとりあのたき|世界遺産|水しぶきが、20キロ先からでも見える滝があるんだよ。アフリカのビクトリアの滝。|ぬれるのがきらいなわたしは、21キロ先にいるね。|ザンビアとジンバブエの間を流れるザンベジ川の滝。幅は約1700メートル。立ちのぼる霧は20キロメートル以上離れた所からも見える。|${UNESCO}「Mosi-oa-Tunya / Victoria Falls」|${UN}509/
moai|モアイ|もあい|世界遺産|モアイはね、900体くらいあるんだよ。作りかけで、山にねてるのもいるの。|起こさないであげようね。|チリのラパ・ヌイ（イースター島）の石像。約900体あるとされ、高さは2メートルから20メートル。石を切り出したラノ・ララクには、作る途中の像が残っている。|${UNESCO}「Rapa Nui National Park」|${UN}715/
lalibela|ラリベラの岩窟教会群|らりべらのがんくつきょうかいぐん|世界遺産|岩を上からほって作った教会があるんだよ。屋根が、地面と同じ高さなの。|建てたんじゃなくて、いらないところを、とったんだね。|エチオピアにある11の教会。12世紀から13世紀ごろ、大きな岩を上から掘り下げ、窓や柱や屋根まで削り出して作った。今も祈りの場として使われている。|${UNESCO}「Rock-Hewn Churches, Lalibela」|${UN}18
djenne|ジェンネの大モスク|じぇんねのだいもすく|世界遺産|世界で一番大きい、どろの建物があるんだよ。アフリカの、ジェンネの大モスク。|どろあそびも、ここまで来ると世界遺産だ。|マリのジェンネにあるモスク。日干しれんがに川の泥を塗って作られ、土の建物として世界最大とされる。今の建物は1907年に建て直された。|${UNESCO}「Old Towns of Djenné」|${UN}116/
shibam|シバームの旧城壁都市|しばーむのきゅうじょうへきとし|世界遺産|砂漠に、どろで作った7階建てのビルがならぶ町があるんだよ。500年くらい前の町なんだって。|上のほうほど、かべがうすいの。よく考えてあるね。|イエメンのシバーム。16世紀の城壁の中に、日干しれんがの塔のような家が並び、高いものは7階ある。「砂漠のマンハッタン」とも呼ばれる。|${UNESCO}「Old Walled City of Shibam」|${UN}192/
wieliczka|ヴィエリチカ岩塩坑|びえりちかがんえんこう|世界遺産|地面の下に、塩でできた教会があるんだよ。像も、かざりも、塩をほって作ったの。|なめたら、おこられるかな。|ポーランドの岩塩の鉱山。地下の坑道は合わせて約300キロメートルに及び、塩の岩に彫った祭壇や像を持つ礼拝堂がある。|${UNESCO}「Wieliczka and Bochnia Royal Salt Mines」|${UN}32/
monarch|オオカバマダラの森|おおかばまだらのもり|世界遺産|チョウがとまりすぎて、枝がしなる森があるんだよ。メキシコの山の中に。|一ぴきは、あんなに軽いのにね。|メキシコの保護区。北はカナダから渡ってくるオオカバマダラというチョウが冬を越す。多い年は最大10億匹に達するとされ、重みで枝がたわむ。近年は数が減っている。|${UNESCO}「Monarch Butterfly Biosphere Reserve」|${UN}1290/
stromatolite|ストロマトライト|すとろまとらいと|世界遺産|オーストラリアの海に、石にしか見えない、とても古いタイプの生き物がいるんだよ。|じっとしてる歴史なら、わたしより上だ。|西オーストラリアのシャーク湾にあるストロマトライト。とても小さな生き物の集まりが作るドーム形のかたまりで、地球で最も古い生命の形の一つとされる。|${UNESCO}「Shark Bay, Western Australia」|${UN}578/
dead-sea|死海|しかい|世界一|水ぎわまで行くと、海より400メートルも低い湖があるんだよ。死海っていうの。|海より低い、海っていう名前の湖。ややこしいね。|イスラエルとヨルダンなどの間にある塩の湖。湖面は海面より400メートル以上低く、地表で最も低い場所とされる。|NASA「The Dead Sea」|https://earthobservatory.nasa.gov/images/77592/the-dead-sea
venus-day|金星の一日|きんせいのいちにち|宇宙で一番|金星はね、一日のほうが、一年より長いんだよ。|明日が来る前に、お正月が来ちゃう。|金星が自分で1回転するには地球の約243日かかり、太陽のまわりを1周する225日より長い。日の出から次の日の出までで数えると約117日になる。|NASA「Venus: In Depth」|https://solarsystem.nasa.gov/planets/venus/in-depth/
venus-sunrise|金星の日の出|きんせいのひので|宇宙の不思議|金星では、お日さまは西からのぼるんだよ。回る向きが、反対なの。|「西から日がのぼる」って言っても、うそじゃない星だね。|金星は地球やほかの多くの惑星と反対の向きに回っているため、太陽は西から昇って東に沈む。|NASA「All About Venus」|https://spaceplace.nasa.gov/all-about-venus/en/
vatican|バチカン|ばちかん|世界一|世界で一番小さい国はね、東京の皇居の半分もないんだよ。バチカンっていうの。|お散歩したら、すぐ外国だ。|バチカンの面積は約0.44平方キロメートルで、世界で最も小さい国。皇居は約1.15平方キロメートル。|外務省「バチカン基礎データ」|https://www.mofa.go.jp/mofaj/area/vatican/data.html
keiunkan|慶雲館|けいうんかん|日本の世界一|世界で一番古い宿は、日本にあるんだよ。1300年も、お客さんをとめてるの。|さいしょのお客さん、元気かな。|山梨県早川町の西山温泉慶雲館。慶雲2年（705年）の開湯と伝えられ、2011年に「世界で最も古い歴史を持つ宿」としてギネス世界記録に認定された。|やまなし観光推進機構「慶雲館」|https://www.yamanashi-kankou.jp/special/keiunkan2019.html
dofuchi|土渕海峡|どふちかいきょう|日本の世界一|世界で一番せまい海峡は、10メートルもないんだよ。小豆島にあるの。|歩いて海をわたると、証明書がもらえるんだって。|香川県の小豆島と前島の間にある海峡。最も狭い所の幅は9.93メートルで、世界一狭い海峡としてギネスブックに認定された。橋を渡ると役場で横断証明書を発行してもらえる。|ニッポン旅マガジン「土渕海峡」|https://tabi-mag.jp/ka0064/
taumata|タウマタの丘|たうまたのおか|世界一|名前が85文字もある丘が、ニュージーランドにあるんだよ。みんなは「タウマタ」ってよぶの。|呼びおわるころには、つうりすぎてるね。|ニュージーランド北島の丘。マオリ語の正式な名前はアルファベットで85文字あり、世界一長い地名として知られる。ふだんは短く「タウマタ」と呼ばれる。|Atlas Obscura「Longest Place Name」|https://atlasobscura.com/places/longest-place-name
bumblebee-bat|キティブタバナコウモリ|きてぃぶたばなこうもり|世界一|世界で一番小さいコウモリはね、3センチくらい。マルハナバチと同じくらいなんだよ。|鼻が、ぶたさんに似てるんだって。|タイなどにすむコウモリ。体長は29ミリから33ミリで、体の長さで比べると世界最小の哺乳類とされる。|Guinness World Records「Smallest mammal」|https://guinnessworldrecords.com/world-records/70467-smallest-mammal
rjukan|リューカンの鏡|りゅーかんのかがみ|変わった町|冬のあいだ、日が当たらない町があってね、山の上に大きい鏡をおいたんだよ。|広場に、ひなたができたんだって。わたしも行きたい。|ノルウェーの谷あいの町リューカン。冬は山にさえぎられて日が差さないため、2013年に山の上へ3枚の大きな鏡を置き、太陽の光を町の広場へ反射させている。|Visit Norway「The giant sun mirrors in Rjukan」|https://www.visitnorway.com/listings/the-giant-sun-mirrors-in-rjukan/3632/
lut-desert|ルート砂漠|るーとさばく|世界遺産|地面が80度にもなる砂漠があるんだよ。イランのルート砂漠。|肉球で歩いたら、たいへんなことになる。|イランの砂漠。人工衛星の観測で、地面の温度が最高80.8度に達した。同じ温度はメキシコなどのソノラ砂漠でも記録されている。気温はこれより低い。|NASA「Iran's Lut Desert」|https://www.earthobservatory.nasa.gov/images/153634/irans-lut-desert
hercules-liger|ライガーのヘラクレス|らいがーのへらくれす|猫の世界一|世界で一番大きいネコ科はね、418キロもあるんだよ。お父さんはライオン、お母さんはトラ。|……けんかは、しないことにする。|ギネス世界記録で「生きている最大のネコ科」とされた、オスのライオンとメスのトラの子「ライガー」のヘラクレス。体長3.33メートル、体重418.2キロ。|Guinness World Records「Largest living cat」|https://www.guinnessworldrecords.com/world-records/largest-living-cat
longest-cat|一番長い家ネコ|いちばんながいいえねこ|猫の世界一|世界で一番長い家ネコは、123センチだったんだって。小学生くらいあるね。|わたしも、のびれば、けっこうあるよ。|ギネス世界記録で最も長い家ネコとされる、メインクーンのスチューイ。2010年に測ったとき、123センチあった。|Guinness World Records「Longest domestic cat ever」|https://www.guinnessworldrecords.com/world-records/108492-longest-domestic-cat-ever
loudest-purr|一番大きなゴロゴロ|いちばんおおきなごろごろ|猫の世界一|ゴロゴロが、そうじきくらい大きいネコがいたんだって。世界記録なの。|テレビは、聞こえなかっただろうね。|イギリスのネコ、マーリンが記録した、家ネコの最も大きなゴロゴロ音は67.8デシベル。2015年にギネス世界記録で紹介された。|Guinness World Records「National Cat Day」|https://www.guinnessworldrecords.com/news/2015/10/national-cat-day-ten-purr-fect-record-setting-felines-404307
oldest-cat|世界一長生きした猫|せかいいちながいきしたねこ|猫の世界一|世界で一番長生きしたネコはね、38歳だったんだよ。クリーム・パフっていう名前。|わたしのあこがれ。|アメリカのテキサス州で暮らした猫クリーム・パフは、1967年8月3日に生まれ、2005年8月6日まで生きた。38歳と3日で、ギネス世界記録の最も長生きした猫。|Guinness World Records「Oldest cat ever」|https://guinnessworldrecords.com/world-records/oldest-cat-ever
cyprus-cat|人のとなりで眠る猫|ひとのとなりでねむるねこ|世界最古|人とネコがいっしょにいた、とても古いしるしはね、9500年前のお墓なんだよ。|そのころから、となりがよかったんだね。|地中海のキプロス島にあるシルロカンボス遺跡で、人の骨のそばから猫の骨が見つかった。約9500年前のもので、一緒に葬られたと考えられている。猫は今の家猫より大きい、ヤマネコの仲間だった。|Guinness World Records「First domesticated cat」|https://www.guinnessworldrecords.com/world-records/first-domesticated-cat
sulawesi-hand|スラウェシ島の手形|すらうぇしとうのてがた|世界最古|6万7800年より前の人の手の形が、インドネシアの洞くつに残ってるんだよ。|ここにいたよって、言ってるみたい。|インドネシアのスラウェシ島の近く、ムナ島の洞窟にある手形。壁に手を当てて色をつけたもので、少なくとも6万7800年前のものと2026年に発表された。年代が分かっている洞窟の絵としては最も古いとされる。|Nature Asia（Nature誌の発表の紹介）|https://www.natureasia.com/en/info/press-releases/detail/9213
bone-flute|ハゲワシの骨の笛|はげわしのほねのふえ|世界最古級|3万5000年くらい前の笛が、ドイツで見つかってるんだよ。鳥の骨でできてるの。|どんな曲だったのかな。|ドイツ南部のホーレ・フェルス洞窟で見つかった笛。ハゲワシの翼の骨に5つの指穴があけてあり、約3万5000年前のものとされる。知られている楽器の中でも特に古いものの1つ。|National Geographic「Bone Flute Is Oldest Instrument, Study Says」|https://www.nationalgeographic.com/culture/article/bone-flute-is-oldest-instrument--study-says
ea-nasir|世界最古の苦情の手紙|せかいさいこのくじょうのてがみ|世界最古|世界で一番古い、お客さんの苦情はね、3700年以上前の、ねん土の板に書いてあるの。|銅の質が、よくなかったんだって。|今のイラクにあった都市ウルの粘土板。ナンニという客が、銅の商人エア・ナーシルに、質の違う銅が届いたと訴えている。紀元前1750年ごろのもので、大英博物館にある。|Guinness World Records「Oldest written customer complaint」|https://www.guinnessworldrecords.com/world-records/537889-oldest-written-customer-complaint
oldest-university|カラウィーイーン大学|からうぃーいーんだいがく|世界最古|世界で一番古い、今も続く大学は、モロッコにあるんだよ。859年に、女の人がはじめたの。|1100年以上、ずっと勉強してるんだね。|モロッコのフェズにあるカラウィーイーン大学。859年にファティマ・アル＝フィフリという女性が建てたモスクから始まった。ギネス世界記録では、今も続く最も古い高等教育機関とされる。|Guinness World Records「Oldest higher-learning institution」|https://guinnessworldrecords.com/world-records/oldest-university
botin|ボティン|ぼてぃん|世界最古|世界で一番古いレストランはね、スペインのマドリードにあるんだよ。1725年から。|300年ぶんの、いいにおい。|マドリードの「ソブリーノ・デ・ボティン」。1725年の開店から営業を続け、ギネス世界記録で世界最古のレストランとされる。もっと古いと名乗る店もある。|Guinness World Records「Oldest restaurant」|https://www.guinnessworldrecords.com/world-records/76907-oldest-restaurant
schonbrunn-zoo|シェーンブルン動物園|しぇーんぶるんどうぶつえん|世界最古|世界で一番古い動物園は、オーストリアのウィーンにあるんだよ。1752年にできたの。|宮殿の、お庭なんだって。|ウィーンのシェーンブルン宮殿の庭にある動物園。1752年に皇帝の動物園として作られた。ギネス世界記録で、続いている動物園として最も古いとされる。|Guinness World Records「Oldest continuously operating zoo」|https://www.guinnessworldrecords.com/world-records/93373-oldest-continuously-operating-zoo
bakken|バッケン|ばっけん|世界最古|世界で一番古い遊園地は、デンマークの森の中にあるんだよ。はじまりは、1583年。|はじめは、わき水に、人が集まったんだって。|コペンハーゲンの北にある遊園地バッケン。1583年に見つかった湧き水に人が集まったのが始まりとされる。途中で閉じていた時期もあるが、ギネス世界記録では今ある最も古い遊園地。|Guinness World Records「Oldest amusement park in operation」|https://www.guinnessworldrecords.com/world-records/oldest-amusement-park-in-operation
salisbury-clock|ソールズベリー大聖堂の時計|そーるずべりーだいせいどうのとけい|世界最古|世界で一番古い、今も動く時計にはね、文字ばんも針もないんだよ。鐘を鳴らすだけなの。|時間は、耳で聞くものだったんだね。|イギリスのソールズベリー大聖堂にある機械の時計。1386年か、それより前に作られた。1時間ごとに鐘を打つための時計で、文字盤がない。|Guinness World Records「Oldest clock」|https://www.guinnessworldrecords.com/world-records/oldest-clock
dannebrog|デンマークの国旗|でんまーくのこっき|世界最古|世界で一番長く使われてる国旗は、デンマークの旗なんだよ。赤に、白い十字。|空からふってきたっていう、伝説もあるの。|デンマークの国旗ダンネブロ。ギネス世界記録では1625年に今の形になったとされ、続けて使われている国旗として最も古い。1219年の戦いで空から降ってきたという伝説がある。|Guinness World Records「Oldest continuously used national flag」|https://www.guinnessworldrecords.com/world-records/oldest-continuously-used-national-flag
sri-maha-bodhi|スリー・マハー菩提樹|すりーまはーぼだいじゅ|スリランカの世界最古|人が植えた木で一番古いのは、スリランカにあるんだよ。もう2300歳くらい。|ずっと、だれかがお世話してきたんだね。|スリランカの古都アヌラーダプラにある菩提樹。約2300年前に植えられたと伝わり、ギネス世界記録で、人が植えたと分かっている最も古い木とされる。今も大切に守られている。|Guinness World Records「Oldest-known human-planted tree」|https://www.guinnessworldrecords.com/world-records/oldest-known-human-planted-tree
jikji|直指|ちょくし|韓国の世界最古|金属の活字で印刷した、一番古い本は、韓国で作られたんだよ。1377年なの。|一文字ずつ、ならべたんだね。|高麗時代の1377年に、清州の興徳寺で印刷された仏教の本。韓国語では「チクチ」と読む。金属活字で印刷された本として残っている中では最も古く、今はフランス国立図書館にある。|Guinness World Records「Oldest book printed using movable metal type」|https://guinnessworldrecords.com/world-records/689333-oldest-book-printed-using-movable-metal-type
shortest-flight|世界一短い定期便|せかいいちみじかいていきびん|世界一|世界で一番短い飛行機の旅はね、2分くらいで着いちゃうの。イギリスの、島から島へ。|すわったら、もう着いてる。|スコットランドのオークニー諸島にある、ウェストレー島とパパ・ウェストレー島を結ぶ定期便。距離は2.74キロで、滑走路を走る時間を入れても約2分。1967年から飛んでいる。|Guinness World Records「Shortest domestic scheduled flight」|https://guinnessworldrecords.com/world-records/63191-shortest-domestic-scheduled-flight
baldwin-street|ボールドウィン通り|ぼーるどうぃんどおり|世界一|世界で一番急な坂道は、ニュージーランドにあるんだよ。家が、かたむいて見えるの。|のぼるのはいいけど、おりるのは、どうかな。|ニュージーランドのダニーデンにある住宅地の道。最も急なところの傾きは34.8パーセント。一度イギリスの道に記録を譲ったが、測り方が見直され、2020年に世界一へ戻った。|Guinness World Records「Baldwin Street in New Zealand reinstated as the world's steepest street」|https://guinnessworldrecords.com/news/2020/4/baldwin-street-in-new-zealand-reinstated-as-the-worlds-steepest-street-614287
png-languages|パプアニューギニアの言葉|ぱぷあにゅーぎにあのことば|世界一|世界で一番、言葉の種類が多い国は、パプアニューギニアなんだよ。840もあるの。|おはようも、840通りあるのかな。|太平洋にある国パプアニューギニアでは840の言葉が使われているとされ、国別で世界一多い。2019年の調査による。|Guinness World Records「Country with most languages」|https://www.guinnessworldrecords.com/world-records/67315-country-with-most-languages
france-time|フランスの時刻|ふらんすのじこく|世界一|時刻が一番たくさんある国は、フランスなんだよ。12種類もあるの。|遠い海の島まで、フランスなんだって。|フランスは、太平洋やカリブ海などにも領土があるため、使う時刻が12種類ある。時期によっては13種類になる。ヨーロッパの本土で使う時刻は1つだけ。|Guinness World Records「Country with the most time zones」|https://www.guinnessworldrecords.com/world-records/584626-country-with-the-most-time-zones
grand-canal|京杭大運河|けいこうだいうんが|中国の世界一|世界で一番長くて古い運河は、中国にあるんだよ。人がほった、水の道なの。|作りはじめたのは、2400年より前なんだって。|北京から南の浙江省まで続く運河。紀元前5世紀に作り始められ、13世紀には2000キロを超える水路になった。今も船が通る。ユネスコは世界で最も長く、最も古い運河としている。|${UNESCO}「The Grand Canal」|${UN}1443/
saqqara|ジェセル王の階段ピラミッド|じぇせるおうのかいだんぴらみっど|エジプト最古|エジプトで一番古いピラミッドはね、階段みたいな形をしてるんだよ。|つるつるのより、のぼりやすそう。|サッカラにあるジェセル王のピラミッド。紀元前27世紀に、平らな墓を何度も大きくして階段の形になった。エジプトで最初のピラミッドで、最も古い大きな石の建物の1つ。|${UNESCO}「Memphis and its Necropolis」|${UN}86/
caral|カラル|からる|アメリカ大陸最古|アメリカ大陸で一番古い文明の町は、ペルーにあるんだよ。5000年くらい前なの。|ひもの結び目で、記録してたんだって。|ペルーの砂漠にある都市の遺跡カラル＝スーペ。約5000年前のもので、大きなピラミッド形の建物が6つある。ひもの結び目で記録を残す「キープ」も見つかっている。|${UNESCO}「Sacred City of Caral-Supe」|${UN}1269/
thingvellir|シンクヴェトリル|しんくゔぇとりる|アイスランドの昔|アイスランドではね、1000年以上前から、野原に集まって話し合いで決めてたんだよ。|天気がいい日だと、いいね。|アイスランドの国立公園。930年に、国じゅうの代表が集まる野外の議会「アルシング」がここで始まり、1798年まで続いた。年に2週間、法律を決め、争いを裁いた。|${UNESCO}「Þingvellir National Park」|${UN}1152/
san-marino|サンマリノ|さんまりの|世界最古級|山の上に、とても古くて小さい共和国があるんだよ。サンマリノっていうの。まわりは全部、イタリア。|小さくても、ずっと自分で決めてきたんだね。|イタリアに囲まれた小さな国。世界で最も古い共和国の1つで、13世紀から続く都市国家の首都がティターノ山の上に残っている。|${UNESCO}「San Marino Historic Centre and Mount Titano」|${UN}1245/
budj-bim|バッジ・ビム|ばっじびむ|オーストラリアの昔|オーストラリアの先住民はね、6600年も前から、水の道を作って、ウナギを育ててたんだよ。|石のならべ方まで、受けついできたんだって。|オーストラリア南東部で、グンディッチマラの人々が溶岩の石を使って水路やせきを作り、ウナギをためて育ててきた場所。少なくとも6600年の歴史があり、世界で最も古い養殖の仕組みの1つ。|${UNESCO}「Budj Bim Cultural Landscape」|${UN}1577/
qanat|ペルシアのカナート|ぺるしあのかなーと|イランの昔|イランにはね、砂漠の下をずっと通る、水のトンネルがあるんだよ。2000年以上前のもあるの。|地面の下に、川をかくしてるんだね。|地下水を、ゆるい坂のトンネルで町や畑まで運ぶ仕組み。ポンプを使わず、水が自然に流れる。ゴナーバードのカナートは紀元前4〜3世紀ごろのもので、長さは13キロを超える。|${UNESCO}「The Persian Qanat」|${UN}1506/
mawsynram|マウシンラム|まうしんらむ|インドの世界一|世界で一番雨がふるといわれる村は、インドにあるんだよ。東京の、7倍くらい。|おひるねが、はかどりそう。|インド北東部メガラヤ州の村。1年に平均で約1万1870ミリの雨が降り、世界で最も雨が多い場所とされる。南米のコロンビアにも、もっと多いといわれる場所がある。|NASA/JPL「Mawsynram, India」|https://www.jpl.nasa.gov/images/pia20437-mawsynram-india/
bhimbetka|ビンベットカの岩絵|びんべっとかのいわえ|インド最古級|インドで一番古いころの絵はね、岩のかげにかいてあるんだよ。動物が、いっぱい。|1万年くらい前の人も、動物を見てたんだね。|インド中部にある岩陰の遺跡。自然の岩のくぼみに、中石器時代から歴史の時代まで、長い間に描かれた絵が残る。インドで知られている中でも特に古い岩絵とされる。|${UNESCO}「Rock Shelters of Bhimbetka」|${UN}925/
thimmamma|ティンマンマ・マッリマヌ|てぃんまんままっりまぬ|インドの世界一|インドにはね、一本だけで森みたいな木があるんだよ。サッカー場、二つ半くらい。|おひるねの場所が、選びほうだい。|インド南部アーンドラ・プラデーシュ州にあるベンガルボダイジュ。枝から下りた根が柱のように育ち、葉の広がりは約1万9000平方メートル。ギネス世界記録で最も広く茂った木とされる。|Smithsonian Magazine「The Biggest Tree Canopy on the Planet Stretches Across Nearly Five Acres」|https://www.smithsonianmag.com/travel/biggest-tree-canopy-planet-stretches-across-five-acres-180962470/
statue-of-unity|統一の像|とういつのぞう|インドの世界一|世界で一番背の高い銅像は、インドにあるんだよ。182メートル。奈良の大仏さまの、10倍より高いの。|頭の上から、なにが見えるかな。|インド西部グジャラート州の川の島に立つ、サルダール・パテルの像。インドの独立に力をつくした政治家で、2018年に完成した。高さは182メートル。|Guinness World Records「Tallest statue」|https://www.guinnessworldrecords.com/world-records/70181-tallest-statue
rani-ki-vav|ラーニー・キ・ヴァーヴ|らーにーきゔぁーゔ|インドの世界遺産|インドにはね、地面の下へおりていく、お寺みたいな井戸があるんだよ。王妃さまの井戸なの。|水のところまで、階段と彫刻が続くんだって。|インド西部のパタンにある11世紀の階段井戸。水を神聖なものと考え、さかさまの寺院のように地下へ7段に作られている。壁には500を超える大きな彫刻がある。|${UNESCO}「Rani-ki-Vav (the Queen's Stepwell) at Patan, Gujarat」|${UN}922
chenab|チェナブ橋|ちぇなぶばし|インドの世界一|世界で一番高いところにかかる鉄道のアーチ橋は、インドにあるんだよ。川から359メートル。|エッフェルとうより、高いんだって。|インド北部のチェナブ川にかかる鉄道の橋。川からの高さは359メートルで、エッフェル塔より約35メートル高い。長さは1315メートルあり、2025年6月に開通した。|Business Standard「PM Modi inaugurates Chenab, Anji rail bridges」|https://www.business-standard.com/india-news/pm-modi-inaugurates-chenab-anji-rail-bridges-usbrl-project-kashmir-125060600485_1.html
odai-yamamoto|大平山元遺跡|おおだいやまもといせき|日本最古級|日本で一番古いころの土器はね、青森で見つかったんだよ。1万5000年より前なの。|そのころから、おなべがあったんだ。|青森県外ヶ浜町にある縄文時代の遺跡。約1万5000年前か、それより古いとされる土器のかけらが見つかった。世界遺産「北海道・北東北の縄文遺跡群」の1つ。|内閣府「Charm of Prehistoric Jomon Period」|https://www.japan.go.jp/kizuna/2021/08/charm_of_prehistoric_jomon_period.html
fuhonsen|富本銭|ふほんせん|日本最古|日本で一番古い、型で作ったお金はね、飛鳥時代のなんだよ。富本銭っていうの。|まんなかに、四角いあながあるよ。|奈良県明日香村の飛鳥池遺跡で、作りかけの富本銭が見つかった。7世紀後半の工房のあとで、和同開珎より古い、日本で最も古い鋳造貨幣だと分かった。|文化遺産オンライン「奈良県飛鳥池遺跡出土品」|https://online.bunka.go.jp/heritages/detail/570311
hyakumanto|百万塔陀羅尼|ひゃくまんとうだらに|日本最古|日本で一番古い印刷物はね、奈良時代に、百万個の小さな塔に入れたお経なんだよ。|百万個。……数えた人、えらいね。|称徳天皇の願いで作られ、770年に完成した。木の小さな塔を百万基作り、印刷したお経を1つずつ納めて寺に分けた。作られた年が分かる印刷物としては、世界でも最も古いものの1つ。|文化遺産オンライン「百万塔 附無垢浄光経陀羅尼」|https://online.bunka.go.jp/index.php/heritages/detail/200082
ujigami|宇治上神社|うじがみじんじゃ|日本最古|日本で一番古い神社の建物は、京都の宇治にあるんだよ。平安時代の木が、まだ立ってるの。|1000年近く、雨やどりができるね。|京都府宇治市の神社。本殿は11世紀後半から12世紀前半ごろに建てられ、残っている神社の建物として最も古い。木の年輪の調査では1060年ごろとされる。|文化遺産オンライン「宇治上神社本殿」|https://online.bunka.go.jp/heritages/detail/156485
kojiki|古事記|こじき|日本最古|今も残ってる、日本で一番古い歴史の本は、古事記っていうんだよ。712年にできたの。|神さまの話から、はじまるんだよ。|712年に太安万侶がまとめ、元明天皇に差し出した本。神話の時代から推古天皇までのことが書かれている。もとの本は残っておらず、書き写したものが伝わっている。|nippon.com「日本の神話(1)」|https://www.nippon.com/ja/japan-topics/g00709/
kongo-gumi|金剛組|こんごうぐみ|日本の世界最古|世界で一番古い会社は、大阪にあるんだよ。お寺を建てる会社で、はじまりは578年なの。|1400年以上、とんかちの音がしてるんだ。|聖徳太子の四天王寺を建てるために、百済から来た宮大工が始めたと伝わる。寺が焼けるたびに建て直してきた。今ある会社として世界で最も古いとされる。|現代ビジネス「「千年企業」はなぜ簡単には潰れないのか」|https://gendai.media/articles/-/53364
hiyoriyama|日和山|ひよりやま|日本で一番|日本で一番低いといわれる山は、仙台にあるんだよ。高さは3メートル。|それなら、わたしも登れる。|仙台市宮城野区の海の近くにある山。もとは6メートルほどあったが、2011年の東日本大震災の津波で削られ、2014年の測量で3メートルとされた。今も毎年、山開きの登山がある。|仙台市「蒲生干潟・日和山・なかの伝承の丘」|https://www.city.sendai.jp/ryokuchihozen/reiwa100sen/ichiran/053.html
butsubutsu|ぶつぶつ川|ぶつぶつがわ|日本で一番|日本で一番短い川は、13メートル半なんだよ。名前は、ぶつぶつ川。|文句を言ってるんじゃなくて、水がわく様子なんだって。|和歌山県那智勝浦町を流れる2級河川。長さは13.5メートルで、法律で決められた1級・2級の川として日本一短い。底からぶつぶつと水が湧く様子から名前がついたといわれる。|るるぶ&more.「ぶつぶつ川」|https://rurubu.jp/andmore/spot/80032531
`).map(told("wonder"));
 // Customs, crafts and festivals people keep today. The same columns as above.
 const CULTURE=rows(`
silbo|シルボ・ゴメーロ|しるぼごめーろ|スペインの文化|スペインのある島ではね、口笛で話ができるんだよ。谷のむこうまで、とどくの。|学校で習うんだって。声より、遠くへ行くんだね。|カナリア諸島のラ・ゴメラ島に伝わる口笛の言葉。スペイン語の音を口笛に置きかえて、どんな内容でも伝えられる。島の人のほとんどが分かり、学校でも教えている。|${ICH}「Whistled language of the island of La Gomera」|${IC}RL/whistled-language-of-the-island-of-la-gomera-canary-islands-the-silbo-gomero-00172
qeswachaka|ケスワチャカのつり橋|けすわちゃかのつりばし|ペルーの文化|ペルーにはね、草であんだつり橋があるんだよ。毎年、村のみんなで、かけ直すの。|インカの時代から、手から手へ、続いてるんだって。|アンデスの深い谷にかかる橋。インカ時代から伝わるやり方で、わらを細いひもにし、太い綱に編んで3日ほどでかけ直す。4つの村の人々にとって、つながりを確かめる神聖な行事でもある。|${ICH}「Annual renewal of the Q'eswachaka bridge」|${IC}RL/knowledge-skills-and-rituals-related-to-the-annual-renewal-of-the-q-eswachaka-bridge-00594
root-bridge|生きている根の橋|いきているねのはし|インドの文化|インドにはね、木の根を育てて作る、生きてる橋があるんだよ。|自分がわたるより、あとの人のために育てるんだね。|インド北東部メガラヤ州で、カシとジャインティアの人々が受け継ぐ橋。ゴムの木の根を川の向こうへ少しずつ導き、長い年月をかけて育てる。70あまりの村に約100の橋がある。|${UNESCO}「Jingkieng jri: Living Root Bridge Cultural Landscapes」（暫定リスト）|https://whc.unesco.org/en/tentativelists/6606/
oostduinkerke|馬で行うエビ漁|うまでおこなうえびりょう|ベルギーの文化|ベルギーの海ではね、馬といっしょに、エビをとるんだよ。馬は胸まで、海に入るの。|馬と人が、おたがいを信じてるんだね。|オーストダインケルケの海辺の漁。力の強い馬が胸まで水につかり、網を引いて岸と平行に歩く。今は12ほどの家が受け継ぎ、潮や砂や馬のことを次の人に教えている。|${ICH}「Shrimp fishing on horseback in Oostduinkerke」|${IC}RL/shrimp-fishing-on-horseback-in-oostduinkerke-00673
castells|人間の塔|にんげんのとう|スペインの文化|スペインのカタルーニャでは、人が人の肩に立って、高い塔を作るんだよ。10段になることもあるの。|下で支える人が、いっぱいいるから、できるんだって。|カタルーニャ地方のお祭りで作られる人の塔「カステイ」。6段から10段で、一番上の3段は子どもが登る。根元は大勢で支え、笛の曲に合わせて組み上げていく。|${ICH}「Human towers」|${IC}RL/human-towers-00364
qvevri|クヴェヴリ|くゔぇゔり|ジョージアの文化|ジョージアではね、大きなつぼを土にうめて、ワインを作るんだよ。たまごみたいな形のつぼ。|土の中で、半年くらい、ゆっくりねむるの。|ぶどうの汁を、皮や種といっしょに素焼きのつぼに入れ、土の中で5〜6か月おく作り方。この国では約8000年前のワインのあとも見つかっている。家族や近所の人どうしで教え合ってきた。|${ICH}「Ancient Georgian traditional Qvevri wine-making method」|${IC}RL/ancient-georgian-traditional-qvevri-wine-making-method-00870
sand-drawing|バヌアツの砂絵|ばぬあつのすなえ|バヌアツの文化|南の島のバヌアツではね、砂に指で、一筆書きみたいな絵をかいて、話を伝えるんだよ。|言葉がちがう人にも、とどくんだって。|80ほどの違う言葉を話す人々が暮らす島々で、気持ちや知識を伝えるために育った砂の絵。1本の指で、とぎれずに線を描いていく。昔話や暮らしの知恵を覚えておく役目もある。|${ICH}「Vanuatu sand drawings」|${IC}RL/vanuatu-sand-drawings-00073
haenyeo|済州島の海女|ちぇじゅとうのあま|韓国の文化|韓国の済州島にはね、80歳をすぎても、海にもぐる海女さんがいるんだよ。10メートルの深さまで。|海の女神さまに、無事をお祈りするんだって。|空気のボンベを使わず、息を止めて貝やウニをとる女性たち。1回に1分ほどもぐり、水から出ると独特の息の音を立てる。海の恵みを守る知恵を、年上の海女から習う。|${ICH}「Culture of Jeju Haenyeo (women divers)」|${IC}RL/culture-of-jeju-haenyeo-women-divers-01068
martenitsa|マルテニツァ|まるてにつぁ|ブルガリアの文化|ブルガリアではね、3月1日に、赤と白のひもを贈りあうんだよ。元気でいてねって。|花がさいた木か、ツバメを見つけたら、はずすの。|3月1日に赤と白の糸の飾りを身につけ、春の最初の花やツバメ、コウノトリを見ると外して枝に結ぶ。ルーマニア、モルドバ、北マケドニアにも同じような習わしがある。|${ICH}「Cultural practices associated to the 1st of March」|${IC}RL/cultural-practices-associated-to-the-1st-of-march-01287
day-of-the-dead|死者の日|ししゃのひ|メキシコの文化|メキシコには、なくなった家族が帰ってくる日があるんだよ。花びらで、家までの道を作るの。|会いたい人がいるのは、いいことだね。|10月の終わりから11月の初めに、亡くなった家族を迎える行事。墓から家まで花びらやろうそくを並べ、好きだった料理を供える。昔からの信仰とカトリックの行事が合わさって生まれた。|${ICH}「Indigenous festivity dedicated to the dead」|${IC}RL/indigenous-festivity-dedicated-to-the-dead-00054
finnish-sauna|フィンランドのサウナ|ふぃんらんどのさうな|フィンランドの文化|フィンランドにはね、550万人に、サウナが330万もあるんだよ。家にも、あるの。|体だけじゃなくて、心も洗うところなんだって。|フィンランドの人にとって、サウナは体を洗うだけでなく、心を落ち着ける大切な場所。家族や友だちと入り、昔は神聖な場所とも考えられていた。|${ICH}「Sauna culture in Finland」|${IC}RL/sauna-culture-in-finland-01596
camel-coaxing|ラクダに歌う儀式|らくだにうたうぎしき|モンゴルの文化|モンゴルではね、赤ちゃんにお乳をあげないお母さんラクダに、歌をうたってあげるんだよ。|そのうち、赤ちゃんを受け入れるんだって。やさしい歌。|親をなくした子や、母に受け入れられない子のために行う。母ラクダのそばで馬頭琴や笛に合わせて歌い、様子を見ながら調子を変えて、少しずつ気持ちをほぐす。|${ICH}「Coaxing ritual for camels」|${IC}USL/coaxing-ritual-for-camels-01061
khoomei|ホーミー|ほーみー|モンゴルの文化|モンゴルにはね、一人で、二つの声を同時に出す歌があるんだよ。ホーミーっていうの。|風や川や、鳥の声から、生まれたんだって。|のどで低い音を出し続けながら、口の形や舌を動かして、笛のような高い音を重ねる歌い方。モンゴル西部のアルタイの山々で生まれた。|${ICH}「Mongolian traditional art of Khöömei」|${IC}RL/mongolian-traditional-art-of-khoomei-00396
nowruz|ノウルーズ|のうるーず|イランや中央アジアの文化|春のはじまりの日が、お正月の国もあるんだよ。3月21日ごろ。ノウルーズっていうの。|昼と夜が、同じ長さになるころだね。|イランや中央アジア、トルコなど広い地域で祝う新年。家族や近所の人が集まり、特別な料理を囲み、およそ2週間、いろいろな行事をする。12の国が一緒に無形文化遺産に登録している。|${ICH}「Nawrouz, Novruz, Nowrouz…」|${IC}RL/nawrouz-novruz-nowrouz-nowrouz-nawrouz-nauryz-nooruz-nowruz-navruz-nevruz-nowruz-navruz-02097
songkran|ソンクラーン|そんくらーん|タイの文化|タイのお正月は、4月なんだよ。年上の人の手に、そっと水をかけて、敬う気持ちを伝えるの。|水で、悪いことを流すんだって。|4月の中ごろに祝うタイの新年ソンクラーン。家族が集まり、仏像や年上の人の手に水を注いで敬い、幸せを願う。友だちどうしで水をかけ合う楽しみもある。|${ICH}「Songkran in Thailand, traditional Thai New Year festival」|${IC}RL/songkran-in-thailand-traditional-thai-new-year-festival-01719
kumbh-mela|クンブ・メーラ|くんぶめーら|インドの文化|インドにはね、世界で一番たくさんの人が、おだやかに集まるお祈りがあるんだよ。川で体を清めるの。|それぞれの願いを持って、遠くから来るんだね。|ヒンドゥー教の巡礼の集まり。4つの町を順にめぐって開かれ、人々は聖なる川に入って罪を洗い流す。ユネスコは、地上で最も大きな、平和な巡礼者の集まりと紹介している。|${ICH}「Kumbh Mela」|${IC}RL/kumbh-mela-01258
durga-puja|ドゥルガー・プージャー|どぅるがーぷーじゃー|インドの文化|インドのコルカタではね、川の土で女神さまの像を作って、お祭りのあと、川へ帰すんだよ。|最後に目をかくと、命がやどるんだって。|秋に10日間行われる、女神ドゥルガーの祭り。ガンジス川の粘土で作った像に目を描いて迎え、最後の日に川へ送る。女神が実家に帰ってくる時期ともいわれ、町じゅうの人が集まる。|${ICH}「Durga Puja in Kolkata」|${IC}RL/durga-puja-in-kolkata-00703
lavash|ラヴァシュ|らゔぁしゅ|アルメニアの文化|アルメニアではね、結婚する二人の肩に、うすいパンをかけてお祝いするんだよ。|しあわせで、ゆたかな家になりますようにって。|土のかまどの内側にはりつけて焼く、うすいパン。女性たちが数人で力を合わせて焼く。結婚式では、豊かさを願って新郎新婦の肩にかける。|${ICH}「Lavash, the preparation, meaning and appearance of traditional bread as an expression of culture in Armenia」|${IC}RL/lavash-the-preparation-meaning-and-appearance-of-traditional-bread-as-an-expression-of-culture-in-armenia-00985
tugging|綱引きの儀式|つなひきのぎしき|アジアの文化|つな引きって、もとは、お米がたくさんとれますようにっていう、お祈りでもあるんだよ。|勝ち負けより、みんなで引くのが大事なんだって。|カンボジア、フィリピン、韓国、ベトナムの米作りの地域に伝わる綱引き。農作業の始まりに、豊作を願って行うことが多い。勝ち負けを争うためではなく、村の人の結びつきを強める。|${ICH}「Tugging rituals and games」|${IC}decisions/10.COM/10.b.12
manden-charter|マンデン憲章|まんでんけんしょう|マリの文化|アフリカのマリではね、800年くらい前の約束ごとを、今も声で伝えてるんだよ。命を大切にって。|書いてなくても、ちゃんと残るんだね。|13世紀の初め、マリ帝国の始まりのころに宣言されたと伝わる憲章。命の尊さ、平和、教育、食べ物の安心などを定めている。世界で最も古い憲法の1つとされ、口伝えで受け継がれてきた。|${ICH}「Manden Charter, proclaimed in Kurukan Fuga」|${IC}RL/manden-charter-proclaimed-in-kurukan-fuga-00290
yurt|キルギスのユルタ|きるぎすのゆるた|中央アジアの文化|中央アジアには、たたんで運べる家があるんだよ。木の骨組みに、羊の毛の布をかけるの。|家ごと、お引っこし。帰る場所が、いっしょに来るんだね。|キルギス、カザフ、カラカルパクの人々が作る、丸い移動式の家。すばやく組み立てて、またたためる。骨組みは主に男性が、布や飾りは主に女性が、力を合わせて作る。|${ICH}「Making Kyrgyz, Kazakh and Karakalpak yurts」|${IC}RL/traditional-knowledge-and-skills-in-making-kyrgyz-kazakh-and-karakalpak-yurts-turkic-nomadic-dwellings-02284
taquile|タキーレ島の織物|たきーれとうのおりもの|ペルーの文化|ペルーのタキーレ島には、一年のくらしを織りこんだ帯があるんだよ。身につける、カレンダーなの。|種まきも、お祭りも、おなかにまいてあるんだね。|チチカカ湖の島に伝わる布作り。耳当てのついた帽子や、農作業と行事の一年を模様にした幅の広い帯が知られる。男性も女性も、毎日の暮らしの中で編んだり織ったりする。|${ICH}「Taquile and its textile art」|${IC}RL/taquile-and-its-textile-art-00166
baltic-song|バルトの歌の祭典|ばるとのうたのさいてん|バルト三国の文化|エストニアやラトビアにはね、何万人もが、いっしょに歌うお祭りがあるんだよ。5年に一度。|ひとりの声も、ちゃんと入ってるんだよ。|バルト三国の歌と踊りの祭典。多いときは4万人が参加する。エストニアでは1869年、ラトビアでは1873年に始まった。両国では5年ごと、リトアニアでは4年ごとに開かれる。|${ICH}「Baltic song and dance celebrations」|${IC}RL/baltic-song-and-dance-celebrations-00087
turkish-coffee|トルココーヒー|とるここーひー|トルコの文化|トルコではね、コーヒーを飲んだあと、カップに残った粉の形で、うらないをするんだよ。|おしゃべりするための、いい理由なんだって。|細かくひいた豆を、水といっしょにゆっくり煮て、上ずみを飲む。お客をもてなし、友だちと語り合う時間を大切にする文化で、婚約の席などでも出される。|${ICH}「Turkish coffee culture and tradition」|${IC}RL/turkish-coffee-culture-and-tradition-00645
kimjang|キムジャン|きむじゃん|韓国の文化|韓国ではね、冬の前に、みんなでたくさんキムチをつけるんだよ。となりの家にも、わけるの。|春から、材料をそろえはじめるんだって。|冬を越すためのキムチを、秋の終わりに家族や近所の人が集まって作り、分け合う行事。春に魚介、夏に塩、夏の終わりに唐辛子と、一年かけて準備する。自分で作れない家にも届ける。|${ICH}「Kimjang, making and sharing kimchi in the Republic of Korea」|${IC}decisions/8.COM/8.23
dutch-miller|オランダの風車|おらんだのふうしゃ|オランダの文化|オランダの風車はね、羽根を止める向きで、お祝いや、お悔やみを伝えることがあるんだよ。|遠くからでも、気持ちが見えるんだね。|風車を動かして守る粉屋の技。羽根の止め方で、誕生や結婚、死などの知らせを村に伝えることもあった。その技は、今も習う人たちへ受け継がれている。|${ICH}「Craft of the miller operating windmills and watermills」|${IC}Decisions/12.COM/11.b.23
barkcloth|ウガンダの樹皮布|うがんだのじゅひふ|ウガンダの文化|ウガンダではね、木の皮をたたいて、布を作るんだよ。はたおりより、古い技なんだって。|雨の季節に、皮をとるんだって。|ムトゥバという木の内側の皮を、木づちで長い時間たたき、やわらかい赤茶色の布にする。王の即位や儀式などで身につける。織物が生まれるより古くからある技術とされる。|${ICH}「Barkcloth making in Uganda」|${IC}RL/barkcloth-making-in-uganda-00139
aka-singing|アカの人々の歌|あかのひとびとのうた|中央アフリカの文化|アフリカの森にくらすアカの人たちは、みんなが歌えるんだよ。四つの声を、その場で重ねるの。|楽ふがなくても、ちゃんと合うんだって。|中央アフリカ共和国の南西部に暮らすアカの人々の合唱。4つの声が絡み合い、歌いながら自由に変えていく。狩りや新しい住まいを作るとき、葬儀などで歌い、暮らしの知恵も伝える。|${ICH}「Polyphonic singing of the Aka Pygmies of Central Africa」|${IC}RL/polyphonic-singing-of-the-aka-pygmies-of-central-africa-00082
wayfinding|カロリンの航海術|かろりんのこうかいじゅつ|ミクロネシアの文化|ミクロネシアにはね、地図も機械も使わないで、広い海をわたる人がいるんだよ。|空や海を見れば、わかるんだって。よく見る人なんだね。|ヤップ州の島々に伝わる、木のカヌー作りと航海の技。地図や計器を使わず、自然の手がかりを読んで進む。村じゅうで舟を作り、師匠から弟子へ教える。今は受け継ぐ人が少なくなっている。|${ICH}「Carolinian wayfinding and canoe making」|${IC}USL/carolinian-wayfinding-and-canoe-making-01735
namahage|来訪神|らいほうしん|日本の文化|秋田のなまはげはね、こわい顔だけど、新しい年の幸せを運んでくる神さまなんだよ。|なまけてないか、見に来るの。……今日は、ねてないよ。|年の初めや季節の変わり目に、仮面や衣装をつけた神が家々を訪れる行事。怠けをいましめ、子どもによい行いを教え、幸せをもたらす。各地の行事が「来訪神」として無形文化遺産になっている。|${ICH}「Thirty-one new elements inscribed on the Representative List」|${IC}news/thirty-one-new-elements-inscribed-on-the-representative-list-00327
book-flood|アイスランドの本の洪水|あいすらんどのほんのこうずい|アイスランドの文化|アイスランドではね、クリスマスイブに、本を贈りあうんだよ。その夜は、みんなで読むの。|ひざの上は、本とわたしで、いっぱいだね。|クリスマス前に新しい本がたくさん出ることから「本の洪水」と呼ばれる。物が少なかった第二次世界大戦のころ、紙は手に入りやすく、本が贈り物に選ばれて広まったといわれる。|NPR「Literary Iceland Revels In Its Annual 'Christmas Book Flood'」|https://www.npr.org/2012/12/25/167537939/literary-iceland-revels-in-its-annual-christmas-book-flood
ethiopian-calendar|エチオピアの暦|えちおぴあのこよみ|エチオピアの文化|エチオピアの一年にはね、13か月目があるんだよ。5日か6日だけの、短い月。|お正月は、9月なんだって。雨の季節が、終わるころ。|エチオピアの暦は、30日の月が12と、5日か6日の月が1つある。新年は9月11日か12日ごろで、年の数え方も世界の多くの国と7〜8年違う。|timeanddate.com|https://www.timeanddate.com/calendar/ethiopia-calendar.html
`).map(told("culture"));
 // id | title | what the cat says | the cat's aside | note
 const CREATURES=rows(`
naked-mole-rat|ハダカデバネズミ|女王さまがいるネズミがいるんだよ。ハダカデバネズミ。名前は、見たまんま。|もうちょっと、いい名前をつけてあげたかった。|アフリカの土の中にすむネズミ。毛がほとんどなく、前歯が飛び出ている。アリのように女王が1匹だけいて、みんなで子育てをする。
tardigrade|クマムシ|水がなくなると、ちぢんで何年も待つ生き物がいるよ。クマムシ。宇宙でも平気だったんだって。|待つのがうまいのは、いいことだ。|1ミリくらいの小さな生き物。水がなくなるとたるのように縮み、何年も眠って待つ。とても寒い所や宇宙でも生きのびられる。
orchid-mantis|ハナカマキリ|花だと思ったら、カマキリでした。っていう虫がいるんだよ。ハナカマキリ。|わたしも、クッションのふりなら得意。|ランの花にそっくりなカマキリ。花のふりをしてじっと待ち、蜜を吸いに来たチョウをつかまえる。
leaf-insect|コノハムシ|葉っぱにそっくりな虫はね、歩くときも、風にゆれるまねをするんだよ。|虫くいの穴まで、まねするんだって。こだわるね。|葉っぱにそっくりな虫。虫食いの穴や枯れた色までまねている。歩くときも葉が風で揺れるように体を揺らし、鳥に見つからないようにする。
giant-isopod|ダイオウグソクムシ|5年以上、なんにも食べなかった記録のある生き物がいるんだよ。ダイオウグソクムシ。|わたしは、5時間でもう無理。|深い海にすむ、ダンゴムシを50センチくらいに大きくしたような生き物。餌の少ない所にすみ、5年以上何も食べずに生きていた記録がある。
axolotl|メキシコサラマンダー|ウーパールーパーは、子どものすがたのまま、大人になるんだよ。|頭のひらひらは、えらなんだって。かみがたじゃないの。|頭の横のひらひらはえらで、水の中で息をしている。ふつうのサンショウウオは大人になるとえらがなくなるが、子どもの姿のまま大人になる。
coconut-crab|ヤシガニ|世界で一番大きいヤドカリはね、ヤシの実を、はさみでわるんだよ。|大きくなったら、もう貝がらは、しょわないんだって。|陸にすむ世界最大のヤドカリの仲間。大きなはさみでヤシの実を割って食べる。子どものころは貝殻を背負うが、大人になると背負わなくなる。
armadillo-lizard|アルマジロトカゲ|あぶないときに、自分のしっぽをくわえて、わっかになるトカゲがいるんだよ。|しっぽは、そうやって使うのか。|危険を感じると、自分のしっぽを口にくわえて丸くなるトカゲ。とげとげのうろこが外側になり、敵がかみつけなくなる。
bombardier-beetle|ミイデラゴミムシ|おしりから、100度のガスを出す虫がいるんだよ。へっぴり虫ってよばれてるの。|……今のは、わたしじゃないよ。|驚くと、おしりから100度を超える熱いガスを吹き出す虫。体の中で2種類の液を混ぜ、そのときだけ熱くしている。
long-named-filefish|ウケグチノホソミオナガノオキナハギ|うけぐちで、体がほそくて、尾が長い。それが全部、名前になったさかながいるんだよ。|ウケグチノホソミオナガノオキナハギ。……言えた。|カワハギの仲間。「うけぐち」「ほそみ」「おなが」など、見た目の手がかりがつながって、とても長い名前になった。
long-named-angler|ミツクリエナガチョウチンアンコウ|まっくらな海で、頭のちょうちんを光らせて、えものをさそうさかながいるんだよ。|名前が長すぎて、よんでるあいだに逃げられそう。|とても長い名前を持つ、チョウチンアンコウの仲間。暗い深海にすみ、メスは頭から伸びた部分を光らせて獲物を誘う。
hagoromo|ハゴロモコンニャクウオ|天女の羽衣みたいなひれのさかながいるんだよ。でも、名前にコンニャクもついてるの。|きれいなのか、おいしそうなのか、どっちなんだろう。|深海にすむ、やわらかな体の魚。長い胸びれを広げて泳ぐ姿が、天女の「はごろも」のように見えることから名前がついた。
otohime|オトヒメコンニャクウオ|りゅうぐうじょうの、おとひめさまの名前をもらったさかなが、深い海にいるんだよ。|タイやヒラメより、えらいのかな。|長い胸びれをひらひら動かす深海魚。竜宮城の乙姫のように見えることから、この名前がついた。
nise-furai|ニセフウライチョウチョウウオ|ニセフウライチョウチョウウオ。はい、一回で言えたら、すごい。|フウライチョウチョウウオに似てるから、ニセなんだよ。|サンゴ礁にすむチョウチョウウオの仲間。「ニセ」も含めて14文字ある、リズムのおもしろい名前。
false-cleaner|ニセクロスジギンポ|おそうじ屋さんのふりをして、お客さんをかじるさかながいるんだよ。ニセクロスジギンポ。|「ニセ」って、名前に書いてあるのにね。|掃除をする魚にそっくりな魚。ほかの魚が掃除をしてもらおうと近づくと、ひれやうろこをかじって食べる。
ojisan|オジサン|オジサンっていう名前のさかながいるんだよ。ほんとうの名前。ひげが2本あるの。|小さいときから、オジサンなんだね。|「オジサン」が本当の名前の魚。ヒメジの仲間で、あごの下に2本のひげがある。ひげで砂の中を探って、隠れた餌を見つける。
ukkari-kasago|ウッカリカサゴ|ウッカリカサゴっていう、さかながいるよ。うっかりしてたのは、人間のほう。|カサゴと、まちがえられてたんだって。|カサゴにとてもよく似た魚。長い間見分けがつかず、カサゴと間違えられていたので、「うっかり」からこの名前がついた。
decorator-crab|モクズショイ|海のゴミをせおって、おしゃれするカニがいるんだよ。モクズショイっていうの。|まわりに合わせて、着がえるんだって。|海藻やカイメンをはさみで切り、背中にくっつけて隠れるカニ。まわりの様子に合わせて、背負うものを変える。
shoebill|ハシビロコウ|動かない鳥って知ってる？　ハシビロコウ。えさが出てくるまで、ずっと待つんだよ。|にらめっこしたら、負けるかも。|靴のような幅の広いくちばしを持つ大きな鳥。餌の魚が出てくるまでほとんど動かずに待つので、「動かない鳥」と呼ばれる。
lumpsucker|ダンゴウオ|おなかに、きゅうばんがあるさかながいるんだよ。ダンゴウオ。3センチの、まるい子。|泳ぐのは、とくいじゃないんだって。それでもいいよ。|大きくても3センチほどの、丸くてだんごのような魚。おなかのひれが吸盤になっていて、岩や海藻にぺたりとくっつく。
vampire-squid|コウモリダコ|英語で、バンパイアっていう名前のイカがいるんだよ。日本ではコウモリダコ。|でも、イカでもタコでもないんだって。みんな、まちがえてる。|深海にすむ、タコともイカとも違う仲間。腕の間に膜があり、広げるとコウモリのマントのように見える。英語では「バンパイア・スクイッド」と呼ばれる。
pistol-shrimp|テッポウエビ|はさみをパチンと鳴らして、えものを気絶させるエビがいるんだよ。テッポウエビ。|ねこだましより、ずっと強い。|片方のはさみだけがとても大きいエビ。すごい速さで閉じると大きな音がして、その力で小さな獲物を気絶させることもある。
basket-star|テヅルモヅル|テヅルモヅルって、言ってみて。……ね、言いにくいでしょ。ヒトデの仲間だよ。|うでが、木の枝みたいに分かれてるの。|ヒトデやクモヒトデの仲間。5本の腕が何度も枝分かれし、夜に大きく広げて、流れてくる小さな餌をつかまえる。
venus-flower-basket|カイロウドウケツ|ガラスのかごの中で、ずっと二人でくらすエビがいるんだよ。大きくなって、出られなくなるの。|なかよしで、よかった。|深海にすむカイロウドウケツは、ガラスのような筋でできた筒形のカイメン。中にドウケツエビのオスとメスが2匹で暮らし、育つと外へ出られなくなる。
barreleye|デメニギス|頭がすきとおってるさかながいるんだよ。目は、頭の中で、上を見てるの。|考えてること、ばれないのかな。|深海にすむ、頭が透明な魚。ドームのような頭の中に緑色の筒のような目が2つ入っていて、上を泳ぐ獲物の影を探す。
goblin-shark|ミツクリザメ|あごだけが、ばねみたいに飛びだすサメがいるんだよ。英語だと、ゴブリンのサメ。|わたしの前足も、あれくらい飛びだす。|深海のサメ。獲物が近づくと、あごだけを前へ突き出してつかまえる。日本の学者の名字から名前がつき、英語では「ゴブリンシャーク」と呼ばれる。
upside-down-jelly|サカサクラゲ|さかさまにすわってるクラゲがいるんだよ。まちがえてるんじゃなくて、わざとなの。|体の中の小さい仲間を、日なたぼっこさせてるんだって。|かさを下にして、海の底に逆さまに座っているクラゲ。体の中にすむ小さな仲間が、日の光を使って栄養を作る。
man-o-war|カツオノエボシ|クラゲみたいに見えるのに、一ぴきじゃない生き物がいるよ。みんなで、一つのからだなの。|どくがあるから、浜べで見つけても、さわらないでね。|海に浮いている青い風船のような生き物。たくさんの小さな仲間が集まって1つの姿になっている。長い触手に強い毒がある。
antlion|アリジゴク|アリジゴクはね、すべり落ちそうなアリに、砂をなげるんだよ。おしりで。|大人になったら、ひらひら飛ぶ虫になるの。|ウスバカゲロウの子ども。乾いた砂にすりばちのような穴を掘って待つ。落ちてきたアリが逃げようとすると、おしりで砂を投げて滑り落とす。
`).map(([id,title,text,catLine,fact])=>Object.freeze({id:"creature:"+id,title,reading:"",category:"めずらしい生きもの",text,catLine,fact,source:null,reference:null}));
 // id | question | answer | the cat's aside
 const RIDDLES=rows(`
iruka|さかさまにすると、かるくなる動物は？|イルカ。さかさに読むと、かるい。|わたしは、さかさまにしてもネコ……じゃなくて、コネ。
shizukesa|名前を言うと、こわれちゃうものは？|しずけさ。|だから、だまってたのに。
feb|28日がある月は、一年にいくつある？|12か月、ぜんぶ。|どの月にも、28日はあるんだよ。
sponge|穴だらけなのに、水をためられるものは？|スポンジ。|おさかなの形のスポンジ、だまされたことがある。
kurage|夏の海で、白いドレスでゆらゆらしてるのは？|クラゲ。|きれいだけど、さわらないよ。
shingo|目が三つ、足が一本。町に立ってるのは？|しんごうき。|目が合うと、みんな止まるんだよ。
six|さかさにすると、三つふえる数字は？|6。さかさにすると、9。|おやつも、さかさにしたらふえるかな。
tamago|使う前に、かならずわるものは？|たまご。|お皿は、使う前にわらないでね。
taiko|たたかれるほど、よろこばれるものは？|たいこ。|わたしは、なでるほうでお願いします。
tomato|前から読んでも、後ろから読んでも同じ野菜は？|トマト。|しんぶんしも、同じだよ。食べられないけど。
socks|赤と青の靴下が、たくさん。見ないで取って、同じ色をそろえるには、何枚いる？|3枚。|三枚目は、かならずどっちかと同じ色になるの。
fishbowl|水そうに、さかなが10ぴき。3びきが向こうへ泳いだよ。何びきいる？|ぜんぶいるよ。|泳いでも、水そうの中だもの。ざんねん。
iron-cotton|1キロの鉄と、1キロのわた。重いのは、どっち？|同じ。どっちも1キロ。|でも、ねるなら、わたのほう。
hole|大きくするほど、軽くなるものは？|穴。|だから、ダンボールには穴をあけるといい。
towel|体をふくほど、ぬれていくものは？|タオル。|おふろあがりは、近づかないでほしい。
promise|あげたのに、まもらないといけないものは？|やくそく。|おやつの時間も、やくそくだよ。
yesterday|いつもあるのに、もう行けないところは？|きのう。|きのうのごはん、おいしかったな。
echo|話しかけると、かならず返事をするのに、自分からは話さないのは？|やまびこ。|わたしは、返事をしないこともある。
name|あなたのものなのに、ほかの人のほうがよく使うものは？|名前。|わたしの名前は、まだ決めてない。
age|ほしくなくても、毎年かならず一つもらうものは？|年。|わたしの年は、ひみつ。
stairs|上がったり下がったりするのに、ぜんぜん動かないものは？|階段。|まん中の段が、いちばん落ちつく。
window|開けても閉めても、外が見えるものは？|まど。|一日中見てても、あきないよ。
chair|足が四本あるのに、歩かないものは？|いす。|すわろうとすると、だいたい、わたしがいる。
puddle|ふまれると、おこったみたいにとびちるものは？|水たまり。|あれは、よけて歩くものだよ。
breath|鳥の羽より軽いのに、長くは持っていられないものは？|息。|今、止めてみたでしょ。
future|いつも目の前にあるのに、見えないものは？|明日。|見えないから、ねて待つ。
`).map(([id,question,answer,catLine])=>Object.freeze({id:"riddle:"+id,question,answer,catLine,source:null,reference:null}));
 const byKind=Object.freeze({wonder:Object.freeze(WONDERS),culture:Object.freeze(CULTURE),creature:Object.freeze(CREATURES)}),NOTES=new Map([...WONDERS,...CULTURE,...CREATURES].map(x=>[x.id,x])),PUZZLES=new Map(RIDDLES.map(x=>[x.id,x]));
 const pick=(a,random)=>a[Math.min(a.length-1,Math.floor(random()*a.length))];
 // quiz: how often it asks "do you want to know?" first and waits for a touch. doubts: what it may add.
 const measures=()=>typeof module!=="undefined"&&module.exports?require("./measures.js"):globalThis.CAT_MEASURES;
 // Four tellings in five of a story with a size go on to compare it with something.
 const COMPARE_RATE=.8;
 function utterance(kind,{random=Math.random,fresh=()=>true,quiz=0,doubts=()=>[]}={}){
  const list=(byKind[kind]||[]).filter(x=>fresh(x.text));if(!list.length)return null;
  const x=pick(list,random),meta={kind:"trivia",trivia:kind,knowledgeId:x.id};
  const aside=random()<.6&&fresh(x.catLine)?[{text:x.catLine,meta:{...meta,kind:"trivia_comment"}}]:[];
  const amount=measures()?.AMOUNTS.has(x.id)&&random()<COMPARE_RATE?measures().compare(x.id,{random,fresh}):null;
  if(amount)aside.unshift({text:amount.text,meta:{...meta,kind:"trivia_comment",measure:amount.measure}});
  if(x.ask&&quiz>0&&fresh(x.ask)&&random()<quiz){const step=(text,step)=>({text,meta:{...meta,step}});
   return {next:x.ask,meta:step("","ask").meta,follow:[...doubts().map(line=>step(line,"ask")),step(x.text,"answer"),...aside]};}
  return {next:x.text,meta,follow:aside};
 }
 // asks: what the cat says before giving the answer away, one line for each touch.
 function riddle({random=Math.random,fresh=()=>true,asks=[]}={}){
  const list=RIDDLES.filter(x=>fresh(x.question));if(!list.length)return null;
  const x=pick(list,random),part=(text,step)=>({text,meta:{kind:"riddle",riddle:step,knowledgeId:x.id}});
  return {next:x.question,meta:part("","question").meta,follow:[...asks.map(line=>part(line,"ask")),part(x.answer,"answer"),part(x.catLine,"comment")]};
 }
 // What the magnifying glass opens. A question keeps its answer to itself.
 function lookup(meta){
  if(meta?.kind==="riddle"){
   const x=PUZZLES.get(meta.knowledgeId);if(!x)return null;const asked=["question","ask"].includes(meta.riddle);
   return {label:"なぞなぞ",category:"なぞなぞ",voice:"猫のなぞなぞ",note:x.question+"\n\n"+(asked?"答えは、猫をさわると言います。":"答え："+x.answer),source:x.source,reference:x.reference,search:"https://www.google.com/search?q="+encodeURIComponent("なぞなぞ")};
  }
  const x=["trivia","trivia_comment"].includes(meta?.kind)?NOTES.get(meta.knowledgeId):null;if(!x)return null;
  const sum=meta.measure?measures()?.explain(x.id,meta.measure):null;
  if(sum)return {factId:x.id+"/"+meta.measure,label:sum.label,category:sum.category,voice:x.title,note:sum.note,source:x.source,reference:x.reference,search:"https://www.google.com/search?q="+encodeURIComponent(sum.search)};
  if(meta.step==="ask")return {label:x.ask,category:x.category,voice:"猫の問いかけ",note:"答えは、猫をさわると言います。",source:null,reference:null,search:"https://www.google.com/search?q="+encodeURIComponent(x.ask.replace(/、?[知聞]りたい？$|、聞きたい？$/,""))};
  return {factId:x.id,label:x.title,category:x.category,voice:"猫の豆知識",note:(x.reading&&x.reading!==x.title?"読み："+x.reading+"\n\n":"")+x.fact+"\n\n猫："+x.catLine,source:x.source,reference:x.reference,search:"https://www.google.com/search?q="+encodeURIComponent(x.title)};
 }
 const NAMED=Object.freeze(CREATURES.filter(x=>/(filefish|angler|hagoromo|otohime|nise-furai|false-cleaner|ojisan|ukkari-kasago|lumpsucker|barreleye|goblin-shark)$/.test(x.id))),NAMES=new Set(NAMED.map(x=>x.title));
 // Its name in an enormous voice, and then the reason to care.
 function fish({random=Math.random,fresh=()=>true}={}){
  const list=NAMED.filter(x=>fresh(x.title)&&fresh(x.text));if(!list.length)return null;
  const x=pick(list,random),meta={kind:"trivia",trivia:"creature",knowledgeId:x.id};
  return {next:x.title,meta:{kind:"fish_shout",fishName:x.title},follow:[{text:x.text,meta},{text:x.catLine,meta:{...meta,kind:"trivia_comment"}}]};
 }
 const creature=name=>{const x=CREATURES.find(x=>x.title===name);return x?lookup({kind:"trivia",knowledgeId:x.id}):null;};
 return Object.freeze({creature,fish,isFish:name=>NAMES.has(name),NAMED,WONDERS:byKind.wonder,CULTURE:byKind.culture,CREATURES:byKind.creature,RIDDLES:Object.freeze(RIDDLES),utterance,riddle,lookup});
})();
if(typeof module!=="undefined")module.exports=CAT_WONDERS;
if(typeof globalThis!=="undefined")globalThis.CAT_WONDERS=CAT_WONDERS;
