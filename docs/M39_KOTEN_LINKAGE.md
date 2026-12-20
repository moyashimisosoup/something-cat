# M39 koten（古典学習帳）百人一首アプリとの連携方針

2026-12-20。koten リポジトリ自体は今回編集しない（gh は moyashimisosoup のみ）。

## 現状の突合結果

- koten: `yama-books/koten` main 4555c38、`packages/hyakunin/` が百人一首アプリ。
- `packages/hyakunin/src/data/generated/poems.json`: 100首。`poemId`（p001形式）・`cardNo`・
  `author.canonical/confirmed`・`kami/shimo/ku`・`reading`（historical/modern/status）・
  `acceptedTextForms`・`sourceRef` を持つ。**歌意・現代語訳のフィールドは無い。**
- 本アプリ `waka-catalog.js`（番号・作者・五句）は上記固定版からの抽出で、
  2026-12-20の機械突合で**全100首の作者・五句が一致**した
  （`evaluation/lookup/fixtures/koten-poems-reduced.json` と検査器で再現可能）。
- koten の AGENTS.md 方針: 生成JSONは再生成可能で正本ではなく、原典Markdownと
  校閲証拠が正本。未校閲を検証済みと主張しない。本データも同じ扱いにする。

## データの形（連携キー）

`evaluation/lookup/waka-gloss-drafts.json` の各項目は koten と同じキーを持つ:

```json
{
  "poemId": "p008",
  "cardNo": 8,
  "number": 8,
  "author": "喜撰法師",
  "ku": ["わが庵は", "都のたつみ", "しかぞすむ", "世をうぢ山と", "人はいふなり"],
  "meaning": "（独自の短い歌意案）",
  "keyTerms": ["世をうぢ山"],
  "notes": "解釈の分かれ目など",
  "source": { "name": "...", "url": "...", "locator": "...",
              "also_verified_by": { "name": "国語便覧『小倉百人一首』各歌項目（JapanKnowledgeSchool）",
                                    "url": "https://school.japanknowledge.com/jks/display/?cids=&lid=52910VC106000",
                                    "locator": "第8番", "checked_on": "2026-12-20" } },
  "verification": { "status": "国語便覧照合済み", "result": "aligned",
                    "key_points": "解釈要点（独自要約）" },
  "confidence": "medium",
  "reviewStatus": "unreviewed",
  "koten_match": "author/kuはkoten固定版4555c386のpoems.jsonと一致（fixture突合済み）"
}
```

- `poemId` / `cardNo` が連携キー。`author` / `ku` は表示・突合用で、正本は koten 側。
- `meaning` / `keyTerms` は本アプリ独自の短い要約。現代語訳の転載ではない。
- `reviewStatus` は `unreviewed`（未校閲）→ 校閲後に `reviewed` 等へ。
  koten 側へ取り込む場合も未校閲のまま検証済み扱いにしない。

## 連携方法の案

1. **共有データとして切り出す（推奨）**: 歌意データを poemId キーの独立JSONとして
   両アプリが読める場所（当面は本リポジトリ `evaluation/lookup/`、将来は koten 側の
   原典Markdown＋校閲証拠へ移管）に置く。生成JSONは再生成可能な形を保つ。
2. **koten側への取り込み手順**: オーナー校閲で `reviewStatus` が上がった歌から、
   koten の原典Markdownへ歌意・根拠・校閲証拠を記録し、生成パイプラインで
   poems.json に `meaning` 等を出す。未校閲分は取り込まないか、未校閲表示付きで分離。
3. **本アプリ側の接続**: 校閲済み分だけを調べるパネルへ接続する。
   接続時は `scripts/stage-site.sh` の公開選別追加と実ページ検査を行う。
   吹き出しの連鎖は無条件に増やさない（依頼書M39）。

## 校閲状態の扱い

- 現在72首すべて `unreviewed`。2026-12-20に国語便覧『小倉百人一首』各歌項目
  （JapanKnowledgeSchool）で全100首を個別参照し、歌意案72首（整合69・修正3: 30,58,84）と
  既存28首（全件整合、差異0）を照合済み。各項目に lid 付き出典と `verification` を記録した。
  照合済みでもオーナー校閲前なので `reviewStatus` は `unreviewed` のまま。
- 補助資料: ビギナーズ・クラシックス『百人一首』（谷知子編、JapanKnowledgeSchool搭載確認）と
  小学館『日本古典文学全集』（古今・新古今の巻は閲覧可、後撰・拾遺・金葉・詞花の単独巻なし）。
  関連歌の初出・詞書・異同は全集で、歌意・解説は国語便覧／ビギナーズ・クラシックスで照合する。
- 掲載方針: 出典は資料として引用し、掲載する歌意は独自にまとめ直す。現代語訳・解説は転載しない。
  koten 側へ取り込む場合もこの方針と出典・照合記録を一緒に移す。
- 解釈の分かれ目がある歌は `notes` に明記し、confidence を medium に留める。
- 校閲で意味が変わった場合は、歌意案の差し替えと根拠の更新を同じコミットで行う。
