# M6a: 背面としっぽ（試作）
- assets/cat.webp は変更しない（blob 0f231c83af43f7c5f3f34764ae298b0178f1e851）。
- assets/cat-rear.webp は既存440px原画トレース背面候補を左右反転、WebP品質90で保存した別素材。しっぽは画面左。圧縮後の輪郭一致率は未計測。
- 休息中は背面、終了時は正面。読み込み失敗時は正面。休息永続化・発言・環境システムは維持。背面の接触判定も左右反転。
- pose.js はしっぽ周辺の水平帯を局所変形する試作。頭・耳は動かさない。完全な独立パーツ分離や大きな振りは後続候補。静止時は元の画像表示に戻す。
- 平常時の稀な揺れ、機嫌・接触・環境への反応、休息中の微小動作を分ける。連続動作は制限し、非表示時・動き軽減設定では停止。無反応も残す。
- 実ブラウザで色差・耳・しっぽ接合・再読込・復帰・スマホ・動き軽減を検収するまでは正式採用/公開完了としない。

## M6.3 production candidate
C independent alpha tail was browser verified in run 48981882097. Front/rear soft midframe screenshots reviewed: no obvious gaps at this scale, not a full motion/physical-device review. Production candidate lazily loads a same-origin pinned Pixi bundle, uses C mesh with cached stationary backing, original raster for neutral, and Canvas fallback on failure. No external API. Add local ear/finite resting breath clips from original raster; no generated new cat and no attempt to invent open eyes. Local part clips take precedence over whole-body reactions; environment side is passed through. Stage only runtime files and license, not evaluation UI. Browser integration test and CI must pass before merging; physical device and all-frame aesthetic review still separate. No production publication at commit.

First production-candidate browser CI 48982492429 passed all six interaction checks; three 390px screenshots reviewed, no obvious raster damage at captured moments. Subsequent hardening: choose a renderer once per clip; loading the optional rig never changes a motion midway. If the context is lost mid-rig, restore static artwork. Added actual blocked-library fallback test. Final candidate CI and rollout status must be confirmed separately.
