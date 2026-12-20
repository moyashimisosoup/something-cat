# 魚が出てくる話（fish stories）

オーナー方針（2026-12-21）: 魚が出てくる話を探して増補する。
時間・手間はかかってよい。出典は資料として引用し、掲載文は独自要約、
転載しない。猫の発言としての増補を目指す。通常版表示への接続はまだしない。

## 既存の魚関連（棚卸し 2026-12-21）

- `cat.js` FISH 257種（名前と読み）、FISH_COMMENTS 20件（猫の短い反応）
- lookup fish 16件: 鯵・鰯・鰹・鮭・鯛・鯖・鰤・鱈・鮎・鰈・平目・秋刀魚・鱒・鰆・鱸・鱧
  （`data/lookup-notes.json` の fish-0〜fish-15）
- 逸話121件中の魚関連8件: zhuangzi-fish、grimm-fisher、aeso-fisher-small、
  anning-fossil、dumas-cook、kong-rong、uji-015、uji-018
- 和歌・言葉: 百人一首に魚の直接登場は少なく、言葉側に「魚心あれば水心」等の
  慣用表現が発言として存在する

## 収集結果（data/fish-stories.json）

63件（candidate 47・hold 16）。checked_on は全件 2026-12-21。

| カテゴリ | 件数 | 内容 |
|---|---:|---|
| 古典・昔話 | 19 | 荘子濠梁の魚、鯉の滝登り、浦島と鯛・平目、グリムの平目、イソップ小魚、鯰絵、枕草子の網代、徒然草の鯉・鰹、鮭の大助、鯨七浦、鯉の報恩、弘法大師とエツ、平家物語の鱸、土佐日記の鯛、今昔の鮨鮎、神功皇后と万葉集の鮎 |
| 漢字・ことわざ・名前 | 23 | 鯛・鰹・鮎・鰯・鱧の字と名前、鯖を読む、鰻登り、鱸と張翰、鰤の出世魚、魚心あれば水心、腐っても鯛、逃がした魚、魚の目に水見えず、水を得た魚、俎板の鯉、猫に鰹節、秋刀魚、左平目右鰈、鱈腹、鮭の読み、鯵、鯉と恋、鰯の頭も信心から |
| 季節・生態・猫 | 21 | 初鰹、土用鰻（諸説）、節分柊鰯、鯉のぼり、雛祭り蛤、秋刀魚南下、鮭の母川回帰、鰻の産卵場、鮎友釣り、平目鰈の目、タツノオトシゴ、クマノミ、デンキウナギ、フグ毒、猫とタウリン・生魚・青魚、招き猫と鯛、シーラカンス、肺魚、ヨシノボリ |

## 形式と品質基準

- 各件: id / title / fish / category / fact（一文独自要約）/ cat_line（猫の一言案、
  事実と分離）/ source{name,url,locator} / checked_on / confidence / status / related
- related には既存 lookup fish ID（`lookup:fish-N`）と本収集内の相互リンク、
  既存逸話 ID（`anecdote:<id>`）を入れた
- 諸説あるものは fact 内に「諸説ある」と注記し、猫の注記
  「〇〇ともいわれてるんだ」形式へ変換できる形にした
- 魚でないもの（鯨・平家蟹・蛤）は fish 欄にその旨を明記した
- 検査: `node scripts/check-fish-stories.cjs`（オフライン）、
  `node --test tests/fish-stories.test.cjs`

## 百科事典の活用と保留

オーナー追加方針: 百科事典の中に知識がわりとあるので、他と合わせながら
百科事典を活用する。魚の生態・名前の由来・行事などは百科事典
（日本大百科全書・世界大百科事典）項目を想定した出典形式にし、
直接確認できないものは確認すべき項目として保留に残す。

- 全件に `encyclopedia` 欄（work / entry / status）を付けた。
  status は `pending_jks_check`（JKSで直接確認待ち）が大半で、
  コトバンク経由で世界大百科事典を確認できたもののみ
  `confirmed_via_kotobank`
- 現出典が商業・個人サイト等で弱い16件は hold にし、hold_reason に
  確認すべき百科事典項目を明記した:
  grimm-hirame、heike-gani、makura-ajiro、sake-osuke、tosa-tai、
  iwashi-yowashi、unagi-nobori、buri-shusseuo、mizu-wo-eta-uo、
  hirame-karei-me、sake-to-shake、aji-wa-aji、hinamatsuri-hamaguri、
  cat-bluefish-caution、manekineko-tai、yoshinobori-sucker
- 次のJKS調査バッチでは、hold 16件と candidate の生態・名前・行事系を
  百科事典項目で確認し、確認できたものから status を更新する

## 次の増補候補

- JKS百科事典・国語辞典での用語確認による confidence 引き上げ
  （特に medium の名前由来系）
- 和歌・季語の魚（氷魚、若鮎、初鰹の俳句等）と season_of リンク
- 魚偏漢字のさらなる収集（鱚・鰆・鰤の字の由来など）
- 表示接続の設計: 調べるパネルの補足か、猫の豆知識発言か、知識ネットワークの
  related_story 辺として使うかは、構成を見て別途判断
