/* The wide world in one breath: heritage sites, landscapes, record holders and odd
   creatures, plus riddles. Every wonder carries its own note and source, checked on
   2026-12-25, so the magnifying glass can open it. Creatures and half
   of the riddles are shortened from the owner's own app, so they carry no credit line.
   No DOM, storage or network. */
const CAT_WONDERS=(()=>{
 const rows=text=>text.trim().split("\n").map(row=>row.split("|").map(s=>s.trim()));
 const UN="https://whc.unesco.org/en/list/",UNESCO="UNESCO World Heritage Centre";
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
`).map(([id,title,reading,category,text,catLine,fact,source,reference])=>Object.freeze({id:"wonder:"+id,title,reading,category,text,catLine,fact,source,reference}));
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
 const byKind=Object.freeze({wonder:Object.freeze(WONDERS),creature:Object.freeze(CREATURES)}),NOTES=new Map([...WONDERS,...CREATURES].map(x=>[x.id,x])),PUZZLES=new Map(RIDDLES.map(x=>[x.id,x]));
 const pick=(a,random)=>a[Math.min(a.length-1,Math.floor(random()*a.length))];
 function utterance(kind,{random=Math.random,fresh=()=>true}={}){
  const list=(byKind[kind]||[]).filter(x=>fresh(x.text));if(!list.length)return null;
  const x=pick(list,random),meta={kind:"trivia",trivia:kind,knowledgeId:x.id};
  return {next:x.text,meta,follow:random()<.6&&fresh(x.catLine)?[{text:x.catLine,meta:{...meta,kind:"trivia_comment"}}]:[]};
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
  return {label:x.title,category:x.category,voice:"猫の豆知識",note:(x.reading&&x.reading!==x.title?"読み："+x.reading+"\n\n":"")+x.fact+"\n\n猫："+x.catLine,source:x.source,reference:x.reference,search:"https://www.google.com/search?q="+encodeURIComponent(x.title)};
 }
 const NAMED=Object.freeze(CREATURES.filter(x=>/(filefish|angler|hagoromo|otohime|nise-furai|false-cleaner|ojisan|ukkari-kasago|lumpsucker|barreleye|goblin-shark)$/.test(x.id))),NAMES=new Set(NAMED.map(x=>x.title));
 // Its name in an enormous voice, and then the reason to care.
 function fish({random=Math.random,fresh=()=>true}={}){
  const list=NAMED.filter(x=>fresh(x.title)&&fresh(x.text));if(!list.length)return null;
  const x=pick(list,random),meta={kind:"trivia",trivia:"creature",knowledgeId:x.id};
  return {next:x.title,meta:{kind:"fish_shout",fishName:x.title},follow:[{text:x.text,meta},{text:x.catLine,meta:{...meta,kind:"trivia_comment"}}]};
 }
 const creature=name=>{const x=CREATURES.find(x=>x.title===name);return x?lookup({kind:"trivia",knowledgeId:x.id}):null;};
 return Object.freeze({creature,fish,isFish:name=>NAMES.has(name),NAMED,WONDERS:byKind.wonder,CREATURES:byKind.creature,RIDDLES:Object.freeze(RIDDLES),utterance,riddle,lookup});
})();
if(typeof module!=="undefined")module.exports=CAT_WONDERS;
if(typeof globalThis!=="undefined")globalThis.CAT_WONDERS=CAT_WONDERS;
