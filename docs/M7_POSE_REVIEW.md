# M7.3 姿勢候補の比較レビュー（未採用）
- 採用済み正面: assets/cat.webp (0f231c83af43f7c5f3f34764ae298b0178f1e851)。背面: assets/cat-rear.webp。どちらも変更なし。
- evaluation/pose-candidates/m7-sheet.webp は2026-12-13に作成した生成画像の512×512 WebP比較縮小版。左上:横向き、右上:斜め向き、左下:丸まる、右下:伏せる。制作原寸は1254×1254。原寸をGitHubに保存したとは扱わない。
- 造形比較: 候補では耳の先端が丸く、内耳・鼻・髭の色と太さ、頭胴比、足の線、巻き尾の形、背景・影が原画と異なる。現時点の判定は「要修正」。原画の平坦な灰褐色、耳の形、閉じた目、小さい鼻、細い髭、丸い足元、尾の渦巻きと太さを優先して修正。四つの姿勢を個別440×440に整え、足元の座標・縮尺・色・部品形状を照合するまで承認しない。
- evaluation/pose-review.html は開発者向け比較ページ。通常画面・Pagesステージング対象外。姿勢候補は評価専用、pose-sequence.js の approved 条件を満たさず、CAT_POSE に接続しない。原画にない足指等を増やさない。
- 技術方針: 新しいキー姿勢は専用のフレーム、微動は既存PixiJS mesh と Canvas。補間で原画を潰さない。参照 https://pixijs.com/8.x/guides/components/scene-objects 。
