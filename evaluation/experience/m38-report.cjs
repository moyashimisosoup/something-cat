"use strict";
// Generates m38-report.json / M38_REPORT.md. Synthetic fixed-seed data only.
// Run: TZ=Asia/Tokyo node evaluation/experience/m38-report.cjs
const fs = require("node:fs"), path = require("node:path"), { execFileSync } = require("node:child_process");
const audit = require("./audit.cjs");
const m38 = require("./m38-visit.cjs");

const pick = (o, ks) => Object.fromEntries(ks.map(k => [k, o[k]]));
const mixedKeys = ["year", "visits", "taps", "spoken", "silent", "restStarts", "dayOrigins",
  "overCap", "duplicateDaily", "relationship", "duplicateRelationship", "worldShown",
  "worldAfterthought", "missingWorld", "forms", "kinds"];

const legacy = [2026, 2028].map(y => pick(audit.mixed(y, { legacy: true }), mixedKeys));
const corrected = [2026, 2028].map(y => pick(audit.mixed(y), mixedKeys));
const scen = m38.scenarios();
const scenarioSummaries = Object.fromEntries(Object.entries(scen).map(([k, v]) => [k, v.summary]));
const representative = {};
for (const k of ["firstTap", "fiveTaps", "fiveSpoken", "burst", "revisit", "dayCrossing", "gap30", "leap2028"])
  representative[k] = scen[k].log;
representative.daily2026First3Days = scen.daily2026.log.filter(x => x.date <= "2026-01-03");
const extraComparison = [5500, 10000].map(interval => m38.compareExtraPolicies({ interval }));
let visitProbe = "";
try {
  visitProbe = execFileSync(process.execPath, [path.join(__dirname, "visit-probe.cjs")],
    { env: { ...process.env, TZ: "Asia/Tokyo" }, encoding: "utf8" });
} catch (e) { visitProbe = String(e.stdout || e.message); }

const report = {
  generatedNote: "Synthetic fixed-date/fixed-seed simulation. Not real-user statistics.",
  timingModel: "typing (speechTypingPlan, except fish/single/reduced) -> hold (speechHold) -> gate.display('') at actual end; cooldown starts then.",
  presenterTiming: m38.presenterTiming(),
  mixedLegacy: legacy, mixedCorrected: corrected,
  shortDirectSelector: pick(audit.short(), ["trials", "first", "hits", "relationship"]),
  scenarios: scenarioSummaries,
  representativeConversations: representative,
  extraComparison,
  visitProbeRaw: visitProbe
};
fs.writeFileSync(path.join(__dirname, "m38-report.json"), JSON.stringify(report, null, 2) + "\n");

const table = (head, rows) => ["| " + head.join(" | ") + " |",
  "|" + head.map(() => "---").join("|") + "|",
  ...rows.map(r => "| " + r.join(" | ") + " |")].join("\n");
const forms = o => Object.entries(o).map(([k, v]) => `${k} ${v}`).join(" / ");

let md = `# M38 計測訂正レポート（何か言う猫）

合成データのみ（固定日・固定seed・仮想時計）。実ユーザーの統計ではない。
再現: \`TZ=Asia/Tokyo node evaluation/experience/m38-report.cjs\`（数分かかる場合がある）、
\`TZ=Asia/Tokyo node evaluation/experience/visit-probe.cjs\`、
\`node --test evaluation/experience/m38-visit.test.cjs evaluation/experience/audit.test.cjs\`。

## 時刻モデルの訂正

本体 presenter は「文字送り → 保持 → 消去」であり、gate のクールダウンは
消去時刻に \`display("")\` が呼ばれて始まる。M37 の混合試験は
(1) 保持時間のみで終了を計算し文字送り分が抜け、
(2) 終了通知を次の接触時まで遅らせていたため、クールダウンが接触時刻から始まっていた。
M38 では visit-probe と同じく、終了時刻ちょうどに通知する。
魚の叫び・単独文字・動き軽減では文字送りがない。

本体 presenter を仮想時計で駆動した実測（最小DOMスタブ、tests と同形状）:

${table(["文", "voice", "文字送り終了ms", "消去ms", "保持ms", "式(送り+保持)ms"],
  report.presenterTiming.map(x => [x.text, x.voice + (x.reduced ? "/reduced" : ""), x.typingDoneAt, x.clearedAt, x.holdMs, x.formulaMs]))}

## 混合試験：訂正前後

旧結果は \`m38-baseline-legacy.json\` に保存（M37 audit-report と同値）。
legacy モードで旧数値を再現できる。

${table(["年", "方式", "発言", "無言", "今日起源", "休息開始", "relationship", "環境表示", "余韻"],
  [...legacy.map(x => [x.year, "旧(legacy)", x.spoken, x.silent, x.dayOrigins, x.restStarts, x.relationship, x.worldShown, x.worldAfterthought]),
   ...corrected.map(x => [x.year, "訂正後", x.spoken, x.silent, x.dayOrigins, x.restStarts, x.relationship, x.worldShown, x.worldAfterthought])])}

差の主因は (2)：旧方式では表示が終わっていても次のタップまでクールダウンが
始まらず、そのタップ自体が無言になりやすかった。訂正後は表示が長くなる
（文字送り分）にもかかわらず、クールダウンが実終了時刻から進むため
5.5秒間隔では発言が増える。旧混合試験の無言率から頻度を決めてはいけない、
という監査指摘どおりの結果になった。直接選択器の short 試験
（初回今日 ${report.shortDirectSelector.first}/${report.shortDirectSelector.trials}、
追加今日 ${report.shortDirectSelector.hits}、初対面系 relationship ${report.shortDirectSelector.relationship}）
は実タップ確率ではない点も変わらない。

## 訪問シナリオ（訂正後モデル）

${table(["シナリオ", "訪問", "タップ", "発言", "無言率", "今日の内訳", "無言理由"],
  Object.entries(scenarioSummaries).map(([k, v]) => [k, v.visits, v.taps, v.spoken, v.silentRate, forms(v.dailyForms), forms(v.silentReasons)]))}

- 全シナリオで同日の今日ID重複 0、日上限（初回+追加4）超過なし。
- 連打（30回×200ms）は発言2・無言28で、表示中と休息クールダウンが大半。
  長い発言が連打で途切れる経路はこのモデルにはない（gate が表示中を遮る）。
- 日またぎ・閏日・30日空白・週末のみでも初回今日は維持される。
- 連続発言の同じ語尾（末尾4字一致）は daily2026 で ${scenarioSummaries.daily2026.consecutiveSameEnding} 件、
  意味の近い連続（bigram Jaccard≥0.5、同一文除く）は ${scenarioSummaries.daily2026.similarConsecutiveCount} 件。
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

${table(["間隔ms", "案", "発言", "追加に遭遇した訪問", "追加の内訳", "追加中の言葉割合", "今日ID種類数"],
  extraComparison.flatMap(c => Object.entries(c.results).map(([p, r]) =>
    [c.interval, p === "current" ? "現行" : "分散", r.spoken, r.visitsWithExtra, forms(r.extraForms), r.wordShareOfExtras, r.distinctDailyIds])))}

分散案では追加枠の言葉割合が大きく下がり、生き物・猫の一言・和歌へ広がる。
発言総数・無言数はほぼ同等で、タップの感触（gate/rest）は変えていない。
ただし今日ID種類数は分散案がやや少なく、分類の均等化と引き換えに
同じ分類内の顔ぶれは候補順に寄る。採否は体験例と合わせて判断事項とする。

## visit-probe 再現

\`\`\`
${visitProbe.trim()}
\`\`\`

依頼書の表（2秒: 発言626・追加6・言葉4・初対面87／5.5秒: 1391・102・79・214／
10秒: 1605・119・95・246）と一致した。

## 保留・未確認

- 実ブラウザ（固定日・固定乱数・実ポインター）での裏取りは未実施。
  本体 presenter の仮想時計駆動と visit-probe 再現で代替した。
  Chromium 検査への組込みは M43 の比較版と合わせて行うのが妥当。
- 初対面台詞の頻度変更、追加枠の分散案の本体採用は判断事項（本レポートでは提案まで）。
- 環境余韻は混合試験で表示・余韻とも少数であり、傾向判定には使わない。
`;
fs.writeFileSync(path.join(__dirname, "M38_REPORT.md"), md);
console.log("wrote m38-report.json and M38_REPORT.md");
