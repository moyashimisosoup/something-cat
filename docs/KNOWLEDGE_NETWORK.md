# 知識ネットワーク設計（単位1: 設計＋初期リンク）

オーナー方針（2026-12-21）: JKS（JapanKnowledgeSchool）を参考に用語や話の内容を確認し、
全集の頭注などから補足・関連話を探して、ネットワーク的な知識を増補したい。
インスタントではなく緻密に深める。出典は資料として引用、掲載文は独自要約、転載なし。

本単位はデータと設計まで。通常版表示への接続はまだしない
（`data/knowledge-links.json` の `production_connected: false` を検査器が固定する）。

## 既存データ棚卸し（2026-12-21時点）

| データ | 件数 | ID体系 | 状態 |
|---|---:|---|---|
| data/lookup-notes.json | 59（言葉31・魚16・生き物12） | `word-N` / `fish-N` / `animal-N`（配列順由来、変更禁止） | approved |
| evaluation/lookup/waka-gloss-drafts.json | 72 | koten `poemId`（p008形式）＋cardNo | approved、国語便覧照合済み |
| evaluation/lookup/waka-existing-review.json | 28 | 同上 | existing-in-production、国語便覧照合済み |
| data/candidates/words.json | 61（候補57・hold4） | `cand-word-<slug>` | candidate / hold |
| data/candidates/organisms.json | 24（候補24） | `cand-org-<slug>` | candidate |
| data/candidates/calendar.json | 42（候補36・hold6） | `cand-cal-<slug>` | candidate / hold |
| data/anecdotes/inventory.json | 121 | 英字slug（`qin-mercury`等） | source-linked 119 / pending 2 |
| cat.js ANECDOTES | 121 | inventoryと同ID | 本文・出典・URL |
| cat.js CHAINS / WAKA_CHAINS | 22 / 100 | wakaNumber | 和歌・ことわざ等の連鎖発話 |
| daily-topic.js TOPICS | 37 | 英字slug | 暦日（誕生日・出来事） |
| cat.js KIGO | 294 | text＋season | 季語 |
| cat.js WORDS / FISH | 5509 / 257 | 語形そのもの | 語彙プール |

候補の related_existing（言葉12・生物2）は「既存語と同一・表記揺れ」と
既に判断済みの記録であり、初期リンクの種になる。

## ノード型

IDは `<型prefix>:<既存IDまたは名称>`。既存IDは作り直さない。

| 型 | ID例 | 備考 |
|---|---|---|
| word | `lookup:word-19`, `term:朝凪` | 調べもの語／語彙プール語 |
| waka | `waka:p097` | koten poemIdと同一。cardNoはrefに保持 |
| author | `author:紫式部` | 百人一首作者100名（同作者の歌は無いため作者ノードが束ねる） |
| organism | `lookup:fish-0`, `lookup:animal-6` | 魚・生き物 |
| calendar | `candidate:cand-cal-...` | 暦日候補（holdは入れない） |
| anecdote | `anecdote:makura-snow` | 逸話121件 |
| anthology | `anthology:古今和歌集` | 出典歌集（次バッチで頭注から） |
| technique | `technique:掛詞` | 掛詞・枕詞・序詞・縁語・係り結び・体言止め・見立て・擬人化・本歌取り |
| season | `season:春` | 春夏秋冬 |
| source | `source:<sha1先頭10桁>` | 出典名そのものをlabelに保持 |

ノードは辺から参照されるものだけ登録する（孤立ノードを作らない）。

## 辺型

| 型 | 意味 | 向き | 初期リンク |
|---|---|---|---:|
| authored_by | 歌→作者 | 有 | 100 |
| uses_technique | 歌→技法 | 有 | 46 |
| sourced_from | 逸話→出典 | 有 | 119 |
| same_term | 同一語・表記揺れ | 無 | 7 |
| shared_term | 語が歌意にも出る | 無 | 2 |
| season_of | 語→季 | 有 | 1 |
| related_story | 作者→逸話 | 有 | 3 |
| anthology_of | 歌→出典歌集 | 有 | 0（次バッチ） |
| related_poem | 歌↔歌（本歌・類想・同題） | 有 | 0（次バッチ） |
| supplement | 補足（頭注由来の背景） | 有 | 0（次バッチ） |

初期リンク合計278辺・469ノード。すべて既存の出典付き記録から機械抽出し、
根拠が既存出典で裏付けられないものは入れていない。

抽出時の注意（実例）: 作者名の文字列一致では「伊勢」（作者）と
「伊勢物語」（逸話出典）が衝突したため、2文字作者は related_story の
自動抽出から除外した。同名衝突は今後も手作業確認の対象。

## 辺の根拠と状態

全辺に必須:
- `evidence.source_name` / `evidence.locator`（箇所）/ `evidence.checked_on` / 任意 `evidence.url`
- `confidence`: high / medium / low（集合リンクや文字列一致由来は medium）
- `reviewStatus`: 当面すべて `candidate`。通常版接続の判断時に approved へ
- `note`: 独自要約の短文（120字以内）。出典本文の転載はしない

未承認混入の禁止: candidate の hold 10件、逸話 pending 2件
（hanshan・tsuru）はネットワークに入れない。検査器が検出する。

生成は `scripts/build-knowledge-links.cjs` の決定的再生成のみ。
手で辺を足す場合は生成器側に抽出規則と根拠を書き、再生成結果と
ファイルが一致することを検査器が保証する。

## 猫の声への変換規則（表示接続時の設計）

- 吹き出しとパネルを分離する。辺の事実はパネル側、猫の声は短い一言だけ。
- 型ごとの言い回し例（独自文、事実の言い換えに留める）:
  - related_poem / shared_term: 「〇〇ともつながってるんだ。」
  - uses_technique: 「ここ、〇〇なんだって。」（技法名はパネルで説明）
  - related_story: 「この人の話、ほかにもあるんだ。」
  - supplement: 「〇〇ともいわれてるんだ。」（解釈分かれの注記と同じ型）
  - sourced_from: 猫は言わない。出典はパネルの参照リンクのみ。
- 1回の発話で辿る辺は1本まで。ネットワークを辿らせるUI（グラフ表示・
  攻略・達成率）は作らない。猫がたまに思い出す程度に留める。
- confidence medium の辺は断定しない言い回しにする。

## koten連携

wakaノードは koten `poemId`（p001〜p100）をそのまま使い、cardNoをrefに持つ。
作者・本文の突合は既存 fixture で済んでいる（docs/M39_KOTEN_LINKAGE.md）。
将来 koten 側が同じ辺データを読む場合も poemId がキーになる。

## 次のJKS調査バッチ計画

優先順位:
1. **候補hold 10件の用語確認**（言葉4: 衣替え・夕涼み・打ち水・秋りん／
   暦日6: モーツァルト・DNA二重らせん論文・室生犀星・ベートーヴェン洗礼・
   林芙美子・紫式部）。JKS国語辞典系・百科で読み・意味・日付根拠を確認し、
   解消できたものから candidate 化してネットワークへ。
2. **全集頭注による歌の補足**（anthology_of / supplement / related_poem）。
   小学館『日本古典文学全集』の古今・新古今巻（閲覧可）から、
   出典歌集・詞書・本歌・類想を1バッチ20首ずつ。後撰・拾遺・金葉・詞花・
   千載出典の歌は国語便覧・ビギナーズ・クラシックス『百人一首』で補う。
   解釈分かれ19首と技法の多い歌を先に。
3. **逸話の関連話**（related_story 拡張）。集合リンク53件を個別箇所へ
   置き換えつつ、同一出典・同一人物・同一説話集の辺を張る。
   pending 2件（hanshan・tsuru）の原典対応もここで。
4. **生き物・言葉と季節**（season_of 拡張）。KIGO完全一致は1件のみだったため、
   JKS辞典・歳時記系で季の裏付けが取れた語から追加。

1バッチの単位: 20件前後（歌20首／逸話20件／用語10件）。
記録形式: 辺ごとに evidence（資料名・箇所・参照日）を必須とし、
要約は独自文。頭注・解説の転載はしない。バッチごとに生成器へ
抽出規則を追加し、検査器・テストを通してからコミットする。

## 豆知識集（追加方針 2026-12-21）

百科事典等で仏教の言葉なども調べ、関心を得られそうな内容や豆知識的な
内容を拾って「豆知識集」として増補し、安定して興味深い知識を取り揃える。
Google検索は確実に行えるものとして残しつつ、猫の発言としての増補を目指す。

### 豆知識ノード（trivia）の型

`data/trivia.json` の items。各件:
- `id`: `trivia-<slug>`、`title` / `reading` / `category`
- `fact`: 一文の豆知識（独自要約、160字以内）
- `cat_line`: 猫の一言案（60字以内）。事実文と分離し、混ぜない
- `source`: 資料名・箇所・参照日（必須）。出典は引用、本文転載なし
- `confidence` / `reviewStatus`（当面 candidate）
- `related`: 知識ネットワークのノードID（`lookup:word-6` 等）

カテゴリ例: 仏教、茶道・仏教背景、古典語、言葉の多義、自然・風雅、
生き物、暦・天文、人物。仏教語彙は独立カテゴリとして増補する。

### 既存データ内の仏教関連語の棚卸し

- 無常（word-6）・知足（word-5）: 仏教語として既存出典で確認済み
- 一期一会（word-10）: 茶道由来、仏教背景は次バッチで百科確認
- 空蝉（word-29）・徒然（word-9）・花鳥風月（word-2）: 古典・風雅系
- 候補・逸話側の仏教関連（僧・寺・経典出典の逸話）は次バッチで棚卸し

初期豆知識は上記6件のみ（既存出典で裏付けられる範囲）。
百科事典（JKS 日本大百科全書・世界大百科事典等）での新規収集は
次バッチ計画の優先順位に組み込む。

### 品質基準

- 出典確認済みのみ収録。検索抜粋だけで確認済みにしない
- 転載なし。豆知識文も猫の一言も独自作成
- 猫の声と事実の分離（fact と cat_line を分け、検査器が混入を検出）
- Google検索入口は従来どおり調べるパネルに残す。豆知識は検索の代替ではなく、
  猫の発言として安定して出せる知識の層
- 関心を得られそうか、猫が言って自然かを採用基準に含める。
  数を急がず、緻密に深める
