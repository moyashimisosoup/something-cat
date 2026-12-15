# PIXEL 試作品納品：蝶 / flutter

APP-039 Pixel Puppet → APP-041 何か言う猫。2026-12-15 JST。
オーナーが実際の接続評価画像を見て「これはこれで融合しているので良い感じ」「試作品として納品」と承認した範囲の納品候補。**正式採用・main統合・Pages公開の承認ではない。**

![蝶の原寸GIF](butterfly-flutter.gif)

## 納品物
- butterfly-flutter.puppet.json：実際の評価で受領した v1 Runtime 素材（16×16、透過+3色、flutter 4コマ・120/90/120/120ms、450msループ）。
- butterfly-flutter.gif：同じ動作の確認用GIF。実機用はRuntime素材を優先する。
- verify.cjs：納品ファイルのハッシュ・基本構造を確認する。node evaluation/pixel-puppet/verify.cjs

## 正本と検証
- PIXEL 実装固定版: https://github.com/moyashimisosoup/pixel-puppet/tree/327c737ec1d21744eb18541e1c07abaeaa0916f1
- 実アプリ接続評価: https://github.com/moyashimisosoup/pixel-puppet/pull/36
- CI: https://github.com/moyashimisosoup/pixel-puppet/actions/runs/49506191616
- 実際の納品サンプル取得: https://github.com/moyashimisosoup/pixel-puppet/pull/37 / https://github.com/moyashimisosoup/pixel-puppet/actions/runs/49522969629
- 接続方針: https://github.com/moyashimisosoup/pixel-puppet/blob/327c737ec1d21744eb18541e1c07abaeaa0916f1/docs/SOMETHING_CAT_PILOT.md
- アダプタ試験の正本: https://github.com/moyashimisosoup/pixel-puppet/blob/327c737ec1d21744eb18541e1c07abaeaa0916f1/evaluation/something-cat-pilot.js

実APP-041固定版 9befa860e0c4f263a666fcf82291a66e950f6206 で蝶の依頼→生成→承認→返却→受取側の採用→環境出現・接触・消滅を試験。既存猫原画bytes一致・旧SVG代替・動き軽減時の原画復帰・Runtime破棄を確認。公開アプリへの実装は未実施。

## 猫側の次工程
- 進行中の M16 PR #20 とは分離。最新 main と対象変更を再照合し、評価専用ブランチで試す。
- 環境ボタンの蝶だけを対象に、既存の出現頻度・台詞・反応・位置・寿命・タッチ・猫原画を保持する。
- 既存SVGは失敗時の代替として残し、Runtimeの再生・破棄・動き軽減を検証する。一般利用者向けの制作依頼ボタンは出さない。
- Runtimeコードは重複コピーせず、正本の固定版を参照。共通コードの正式採用・ライセンス・配布権利・本番への反映は別途確認する。
- この納品PRでは本体・公開用stage・既存PRを変更しない。試作品データのみ評価ディレクトリへ保存する。公開ページへの配備なし。
