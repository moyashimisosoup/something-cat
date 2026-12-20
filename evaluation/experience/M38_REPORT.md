# M38 計測訂正レポート（何か言う猫）

合成データのみ（固定日・固定seed・仮想時計）。実ユーザーの統計ではない。
再現: `TZ=Asia/Tokyo node evaluation/experience/m38-report.cjs`（数分かかる場合がある）、
`TZ=Asia/Tokyo node evaluation/experience/visit-probe.cjs`、
`node --test evaluation/experience/m38-visit.test.cjs evaluation/experience/audit.test.cjs`。

## 時刻モデルの訂正

本体 presenter は「文字送り → 保持 → 消去」であり、gate のクールダウンは
消去時刻に `display("")` が呼ばれて始まる。M37 の混合試験は
(1) 保持時間のみで終了を計算し文字送り分が抜け、
(2) 終了通知を次の接触時まで遅らせていたため、クールダウンが接触時刻から始まっていた。
M38 では visit-probe と同じく、終了時刻ちょうどに通知する。
魚の叫び・単独文字・動き軽減では文字送りがない。

本体 presenter を仮想時計で駆動した実測（最小DOMスタブ、tests と同形状）:

| 文 | voice | 文字送り終了ms | 消去ms | 保持ms | 式(送り+保持)ms |
|---|---|---|---|---|---|
| 今日の言葉は「木漏れ日」。 | normal | 1020 | 3490 | 2470 | 3490 |
| 鯵 | fish | 0 | 2400 | 2400 | 2400 |
| 今日の言葉は「木漏れ日」。 | normal/reduced | 0 | 2470 | 2470 | 3490 |
| 猫。 | normal | 85 | 2485 | 2400 | 2485 |

## 混合試験：訂正前後

旧結果は `m38-baseline-legacy.json` に保存（M37 audit-report と同値）。
legacy モードで旧数値を再現できる。

| 年 | 方式 | 発言 | 無言 | 今日起源 | 休息開始 | relationship | 環境表示 | 余韻 |
|---|---|---|---|---|---|---|---|---|
| 2026 | 旧(legacy) | 302 | 688 | 67 | 15 | 13 | 6 | 0 |
| 2028 | 旧(legacy) | 298 | 692 | 56 | 15 | 15 | 3 | 1 |
| 2026 | 訂正後 | 431 | 559 | 75 | 15 | 19 | 8 | 2 |
| 2028 | 訂正後 | 443 | 547 | 70 | 15 | 20 | 2 | 2 |

差の主因は (2)：旧方式では表示が終わっていても次のタップまでクールダウンが
始まらず、そのタップ自体が無言になりやすかった。訂正後は表示が長くなる
（文字送り分）にもかかわらず、クールダウンが実終了時刻から進むため
5.5秒間隔では発言が増える。旧混合試験の無言率から頻度を決めてはいけない、
という監査指摘どおりの結果になった。直接選択器の short 試験
（初回今日 1000/1000、
追加今日 399、初対面系 relationship 645）
は実タップ確率ではない点も変わらない。

## 訪問シナリオ（訂正後モデル）

| シナリオ | 訪問 | タップ | 発言 | 無言率 | 今日の内訳 | 無言理由 |
|---|---|---|---|---|---|---|
| firstTap | 1 | 1 | 1 | 0 | word 1 |  |
| fiveTaps | 1 | 5 | 4 | 0.2 | word 1 / waka 1 | display_visible 1 |
| fiveSpoken | 1 | 6 | 5 | 0.167 | word 1 / waka 1 | display_visible 1 |
| thirtyTaps | 1 | 30 | 23 | 0.233 | word 1 / waka 3 | display_visible 6 / gate_cooldown 1 |
| burst | 1 | 30 | 2 | 0.933 | word 1 | display_visible 24 / resting_cooldown 4 |
| revisit | 3 | 15 | 11 | 0.267 | word 1 / waka 2 | display_visible 3 / gate_cooldown 1 |
| dayCrossing | 1 | 12 | 12 | 0 | word 1 / waka 1 |  |
| gap30 | 2 | 10 | 8 | 0.2 | anniversary 1 / word 1 / waka 1 | display_visible 2 |
| weekends2026 | 104 | 520 | 398 | 0.235 | cat 24 / word 41 / birthday 4 / waka 18 / calendar 18 / anniversary 5 / elapsed 17 / fish 2 / animal 3 | display_visible 66 / gate_cooldown 54 / no_text 2 |
| leap2028 | 4 | 20 | 17 | 0.15 | calendar 1 / word 2 / waka 1 / birthday 1 | gate_cooldown 2 / display_visible 1 |
| daily2026 | 365 | 1825 | 1369 | 0.25 | elapsed 53 / calendar 70 / word 119 / cat 62 / animal 20 / anniversary 20 / birthday 14 / fish 25 / waka 50 | display_visible 260 / gate_cooldown 190 / no_text 6 |
| daily2028 | 366 | 1830 | 1376 | 0.248 | elapsed 58 / cat 68 / word 126 / waka 47 / calendar 52 / anniversary 20 / birthday 14 / fish 34 / animal 17 | display_visible 258 / gate_cooldown 193 / no_text 3 |

- 全シナリオで同日の今日ID重複 0、日上限（初回+追加4）超過なし。
- 連打（30回×200ms）は発言2・無言28で、表示中と休息クールダウンが大半。
  長い発言が連打で途切れる経路はこのモデルにはない（gate が表示中を遮る）。
- 日またぎ・閏日・30日空白・週末のみでも初回今日は維持される。
- 連続発言の同じ語尾（末尾4字一致）は daily2026 で 1 件、
  意味の近い連続（bigram Jaccard≥0.5、同一文除く）は 2 件。
  例は m38-report.json の similarConsecutive を参照。文字列一致で異なる歌・同名作者は削除していない。
- 再登場間隔は m38-report.json の reappearance に記録（対象ID単位。
  「日次重複なし」はこの範囲の主張である）。

代表会話（省略なし）は m38-report.json の representativeConversations に保存した
（firstTap / fiveTaps / fiveSpoken / burst / revisit / dayCrossing / gap30 / leap2028 /
daily2026 の最初の3日）。各行に日付・話題ID・実表示時刻・種類・表示終了時刻・
無言理由を持つ。中断原因は本モデルでは発生せず interrupted は常に null
（表示中のタップは発言を中断せず無言になる）。

## 追加枠：現行案 vs 分散案

同日・同seed・永続訪問者（2026年毎日正午、5タップ）。分散案は
記念日優先・間隔・確率・日上限を現行と同一に保ち、追加候補の選択だけを
「言葉優先」から「言葉／生き物／猫の一言／和歌のうち最も長く使っていない分類」
へ変えた比較実装（evaluation 内のみ、本体は未変更）。

| 間隔ms | 案 | 発言 | 追加に遭遇した訪問 | 追加の内訳 | 追加中の言葉割合 | 今日ID種類数 |
|---|---|---|---|---|---|---|
| 5500 | 現行 | 1369 | 68 | word 48 / waka 20 | 0.706 | 119 |
| 5500 | 分散 | 1352 | 74 | word 18 / fish 10 / cat 19 / waka 18 / animal 9 | 0.243 | 114 |
| 10000 | 現行 | 1623 | 116 | word 93 / waka 22 / anniversary 1 | 0.802 | 120 |
| 10000 | 分散 | 1622 | 110 | word 26 / fish 14 / cat 28 / waka 27 / animal 14 / anniversary 1 | 0.236 | 115 |

分散案では追加枠の言葉割合が大きく下がり、生き物・猫の一言・和歌へ広がる。
発言総数・無言数はほぼ同等で、タップの感触（gate/rest）は変えていない。
ただし今日ID種類数は分散案がやや少なく、分類の均等化と引き換えに
同じ分類内の顔ぶれは候補順に寄る。採否は体験例と合わせて判断事項とする。

## visit-probe 再現

```
{
  interval: 2000,
  visits: 365,
  spoken: 626,
  firstDaily: 365,
  extraVisits: 6,
  extraWord: 4,
  firstGreeting: 87
}
{
  interval: 5500,
  visits: 365,
  spoken: 1391,
  firstDaily: 365,
  extraVisits: 102,
  extraWord: 79,
  firstGreeting: 214
}
{
  interval: 10000,
  visits: 365,
  spoken: 1605,
  firstDaily: 365,
  extraVisits: 119,
  extraWord: 95,
  firstGreeting: 246
}
No third line 8,11,12,13,14,18,19,20,24,25,26,27,30,32,34,37,38,39,40,41,42,43,44,45,47,48,49,50,51,52,53,54,56,58,59,60,61,62,63,64,65,67,68,69,70,71,72,73,74,75,77,78,80,81,82,83,84,85,86,87,88,89,90,91,92,94,95,96,97,98,99,100
```

依頼書の表（2秒: 発言626・追加6・言葉4・初対面87／5.5秒: 1391・102・79・214／
10秒: 1605・119・95・246）と一致した。

## 保留・未確認

- 実ブラウザ（固定日・固定乱数・実ポインター）での裏取りは未実施。
  本体 presenter の仮想時計駆動と visit-probe 再現で代替した。
  Chromium 検査への組込みは M43 の比較版と合わせて行うのが妥当。
- 初対面台詞の頻度変更、追加枠の分散案の本体採用は判断事項（本レポートでは提案まで）。
- 環境余韻は混合試験で表示・余韻とも少数であり、傾向判定には使わない。

## 採用後の再計測（2026-12-20、通常版へ移植済み）

オーナー判断で分散案を `daily-topic.js` の extra 選択へ移植した。
カテゴリ内も最近履歴で回す（最も長く使っていない候補）ため、
旧比較で減っていた今日ID種類数はむしろ増えた。
同条件（2026年毎日正午・5タップ・同seed）で旧方式（legacy再現）と
通常版（production）を比較:

| 間隔ms | 案 | 発言 | 追加に遭遇した訪問 | 追加の内訳 | 追加中の言葉割合 | 今日ID種類数 |
|---|---|---|---|---|---|---|
| 5500 | 旧 | 1349 | 80 | word 57 / waka 23 | 0.713 | 114 |
| 5500 | 通常版 | 1371 | 70 | word 17 / fish 9 / cat 17 / waka 19 / animal 8 | 0.243 | 123 |
| 10000 | 旧 | 1600 | 96 | word 76 / waka 20 | 0.792 | 117 |
| 10000 | 通常版 | 1611 | 110 | word 27 / fish 14 / cat 27 / waka 28 / animal 14 | 0.245 | 126 |

記念日優先・間隔・確率・日上限は不変。同日重複0、上限超過なし。
履歴は保存済み追加枠（今日以前のみ、時計戻りの未来行は無視）に
今日の初回話題を最新使用として加える。初回と同じ分類の追加を避け、
カテゴリ内は最も長く使っていない候補、生き物内は魚／動物を交互に回す。
暦・経過日数は初回側で既に扱うため追加枠では代替候補に留める。
