# M39 調べる内容の増補（前半）進捗記録

2026-12-20。基点 origin/m38-m43/muse（95a4ea5）から `m39/lookup-data`。
main統合・公開・原画変更は対象外。未校閲情報は通常版に接続していない。

## 成果物

| ファイル | 内容 | 通常版接続 |
|---|---|---|
| `data/lookup-inventory.json` | 既存59項目の不足表＋百人一首100首の表示状態（`scripts/build-lookup-inventory.cjs` で再生成可） | なし（記録用） |
| `data/lookup-notes.json` | 今日の言葉31・魚16・生き物12の読み／意味・特徴一文／独自用例・観察着眼点／参照先 | **未接続**。`scripts/stage-site.sh` は `data/` を公開対象に含めないためPagesに出ない。接続には stage-site.sh 追加＋実ページ検査＋オーナー採用判断が別途必要 |
| `data/lookup-src/*.json` | 調査断片（words / living / waka-g1〜g3）。統合は `scripts/merge-lookup-src.cjs` | なし |
| `evaluation/lookup/waka-gloss-drafts.json` | 未収録72首の独自歌意案（24首×3群）。全件 `status: unreviewed` | **接続禁止**（評価用） |
| `evaluation/lookup/waka-existing-review.json` | 既存28首（chain 5＋gloss 23）の校閲記録 | 既存表示のまま変更なし |
| `evaluation/lookup/fixtures/koten-poems-reduced.json` | koten固定版 poems.json の number/author/ku 抽出（CC BY 4.0、オフライン検査用） | なし |
| `scripts/validate-lookup-data.cjs` | オフライン検査器（欠番・重複・読み欠落・URL形式・出典なし・循環参照・表示長・歌番号誤り・未承認混入） | CI組込は未実施（`evaluation/lookup/lookup-data.test.cjs` で実行可） |
| `scripts/check-lookup-links.cjs` | リンク確認（手動実行専用、通常CIでは実行しない） | — |

既存ID（word-N / fish-N / animal-N）は配列位置由来で固定し並べ替えていない。
`cat.js` / `daily-topic.js` へは追記していない。`wordFor` は語数で剰余を取るため、
語の直接追記は旧日の表示を変える。新語は比較版から試すこと。

## 件数内訳（2026-12-20時点）

### 既存59項目

- 収集: 59件（言葉31・魚16・生き物12）
- 根拠確認済み（参照先ページを実際に開いて確認）: 50件 → `status: candidate`（採用候補）
- 保留: 9件 → `status: hold`（下表）
- 実装接続済み: 0件（通常版未接続）
- confidence: high 32 / medium 26 / low 1（月白、hold内）

保留9件はいずれも参照先本文を開けなかった（レート制限429）ため、
検索抜粋だけで確認済みにせず保留した。URLは実在確認できたもののみ記載。

| ID | 語 | 保留理由・次の確認先 |
|---|---|---|
| word-11 | 月白 | 本文未確認。加えて色名「げっぱく」と季語「つきしろ」の両義があり、猫の反応文から色名側を仮採用（low）。本文確認とあわせて判断確認が必要 |
| word-16 | 日和 | 参照先本文の確認 |
| word-17 | 余韻 | 同上 |
| word-18 | 閑寂 | 同上 |
| word-19 | 凪 | 同上 |
| word-20 | 朧 | 同上 |
| word-21 | 清風 | 同上 |
| word-22 | 風待ち | 本文確認。読み「かぜまち／かざまち」両形の見出し扱いも確認 |
| word-24 | 心地 | 参照先本文の確認 |

判断事項（採用前に確認）:

- 空蝉（word-29）: この世／人の意と蝉の抜け殻の両義から抜け殻を採用（medium）。意図が現世側なら差し替え。
- 微睡み（word-14）: 辞書見出しは動詞「微睡む」。連用形名詞形として語釈を採用（medium）。
- 総称として明記: 鯛・鰈・鱒・ペンギン・フクロウ。代表例として書いたもの: 鰯（マイワシ）、鮭（シロザケ）、鯖（マサバ）、鱈（マダラ）、ペンギン（フンボルト）、ハリネズミ（ヨツユビ）、ヤマネ（ニホンヤマネ）、モモンガ（ニホンモモンガ）、カワウソ（コツメ）。
- 多義語は summary に今回の意味を明記（知足・無常・小春日和・水鏡・風音・灯火など）。

### 百人一首100首

- 突合: 番号・作者・五句は `waka-catalog.js` と koten固定版（4555c386）poems.json が**全100首一致**（fixtureで機械検査）。
- 既存歌意あり: 28首（chain 5首: 5,9,10,33,57／gloss 23首）。校閲記録を作成。既存chain 5首の表記は catalog と異なる箇所があるが、waka-credits.txt の通り従来表記を維持し黙って直していない。
- 未収録72首: 24首×3群で独自歌意案を作成。全件 `unreviewed`、confidence high 27 / medium 45。解釈の分かれ目・技法の notes 付き69件。
- 歌意の根拠: 公開資料（嵯峨嵐山文華館ほか）を開いて確認した範囲で記録。加えて国語便覧『小倉百人一首』各歌項目（JapanKnowledgeSchool、2026-12-20参照）での個別照合が統合担当側で進行中。照合が済んだ歌から confidence/status を更新する。現代語訳の転載はせず独自要約のみ。
- 実装接続済み: 0件（評価用データとして分離）。

解釈の分かれ目が大きい番号（notes参照、オーナー校閲時の重点）:
8, 18, 19, 20, 24, 25, 26, 27, 30, 38, 42, 43, 44, 45（第1群）、
48, 50, 52, 54, 58, 59, 67, 68（第2群）、
74, 75, 80, 85, 88, 90, 94, 95, 98, 99, 100（第3群）。

## 検査

- `node scripts/validate-lookup-data.cjs` → OK
- `node --test evaluation/lookup/lookup-data.test.cjs` → 5件pass
- 既存 `node --test tests/cat.test.cjs` → 202件pass（基点で確認、本変更は通常版コードに触れていない）
- リンク確認は `node scripts/check-lookup-links.cjs`（手動、未実行分は保留表参照）

## 残り（M39後半・判断事項）

- hold 9件の本文確認と月白・空蝉の意味判断
- JapanKnowledgeSchool 国語便覧による72首＋既存28首の個別照合と status 更新
- 追加候補（季節語・生活語60語、動植物24件、暦日36件）と逸話121件の出典棚卸しは後半
- 通常版接続の範囲（調べるパネルへ何を出すか）はオーナー判断
