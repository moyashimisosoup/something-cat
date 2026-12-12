# APP-041 M6: アニメーション技術調査・比較試験方針
調査日: 2026-12-12 JST。設計候補、未導入。既存正面原画・発言・休息・環境ロジックは維持。

## 先行実装・一次資料
- oneko.js https://github.com/adryd325/oneko.js/ : 静的Webでのスプライトと状態別動作の参考。コード/素材の権利は個別に確認。
- DeskCat https://github.com/coglabss/deskcat : 気分・行動・アニメーション・移動の分離。READMEによればコードMIT、画像は別条件。コード・画像の移植は未実施。
- Bone 2D https://github.com/iamgatz/Bone-2D / https://iamgatz.github.io/Bone-2D/ : ブラウザ制作、画像メッシュ、ボーン、物理制約、曲線、PNG連番・スプライト・単体プレイヤー出力。コードMIT、ブランド/デモ素材は別条件、Spine公式ランタイムも別ライセンス。第一の制作ツール候補。実動作・出力物の依存/ライセンス検証未実施。
- PixiJS https://pixijs.com/8.x/guides/components/scene-objects/mesh / https://github.com/pixijs/pixijs/blob/dev/LICENSE : MIT。MeshSimple/MeshPlaneで元画像の頂点変形、MeshRopeで曲線に沿うテクスチャ。第二の再生実装候補。単純なロープでは渦巻き尾の太さが崩れうるため weighted mesh を優先。
- Rive https://rive.app/use-cases/character-animation / https://rive.app/pricing : ボーン・メッシュ・状態機械。MITランタイム、現時点の公式料金ページでは無料書き出しにスプラッシュ表示。追加費用や表示を伴う採用はしない。設計参考。
- Godot https://docs.godotengine.org/en/stable/tutorials/animation/cutout_animation.html / https://docs.godotengine.org/en/latest/tutorials/animation/2d_skeletons.html : 切り絵とフレームの併用、重み付きメッシュの参考。Webアプリ全体の移行は不要。
- アニメーション原則 https://ics.uci.edu/~fowlkes/class/ics162/exercises/animation_principles.html : 緩急・予備動作・追従・余韻を活用。

## 比較試験（既存PR #9を基準、公開は別）
A: 現在のCanvas帯変形（基準）。B: 原画抽出レイヤー＋3～5本のボーン/重み付きメッシュ、根元固定、先端遅延。Bone 2Dの独立プレイヤーまたは連番出力を試す。C: PixiJSのMeshSimple等による同一形状の再生。いずれも原画を新規生成しない。画像編集・分割後の静止再合成を原画と画素比較する。B/Cは未実装。
- しっぽ: 根元→中間→先端の時間差、弧、減衰。ゆっくり一往復、短い苛立ち、寝ながら一度だけ動く。常時揺らさない。
- 耳: 片耳の微動、元形状に戻る。顔・胴体は原則固定。
- 姿勢: 正面/背面/側面/寝姿は専用画像、正面と背面の間は横向き等の中間キー。無理な左右縮小や顔のモーフは避ける。
- 動作状態: idle / alert / turn / rest / sleep / wake / groom / chase。既存の休息が優先。発言と身体動作を独立。無反応も選択肢。
- 再生の比較: 軽い動作をCanvasまたはPNG連番で再生する選択肢を残し、重いランタイム採用は実測後。依存を採用するならバージョン固定、ライセンスとNOTICE、オフライン配信、外部APIなし。画像/デモの流用なし。

## 検収条件
静止時は原画をそのまま表示、耳・頭・胴体の意図しない変化なし、しっぽ接合の隙間/背景の揺れなし、開始終了の飛びなし、左右反転した背面、タップ位置と表示が一致。画素比較、動作動画比較、PC/iOS/Androidでの描画・処理時間・転送サイズを測定する。非表示時停止・prefers-reduced-motion・低性能端末で静止フォールバック・既存73テスト維持。数値上の採用閾値は比較結果を確認して確定。
## 状態
PR #9 の試作は保留/比較対象。調査結果のみ。外部ライブラリ導入、有料契約、他社素材流用、main統合・Pages公開は未実施。
