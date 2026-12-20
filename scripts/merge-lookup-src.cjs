"use strict";
// M39: merge research fragments in data/lookup-src/ into the canonical
// data files. Fragments are kept for provenance; rerunning is idempotent.
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
const write = (rel, data) => {
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.writeFileSync(path.join(root, rel), JSON.stringify(data, null, 1) + "\n");
  console.log("wrote", rel);
};

const inventory = read("data/lookup-inventory.json");
const order = new Map(inventory.items.map((i, n) => [i.id, n]));
const notesItems = [
  ...read("data/lookup-src/words.json").items,
  ...read("data/lookup-src/living.json").items,
].sort((a, b) => order.get(a.id) - order.get(b.id));
write("data/lookup-notes.json", {
  version: 1,
  production_connected: false,
  production_note:
    "通常版未接続。scripts/stage-site.sh は data/ を公開対象に含めないため Pages には出ない。" +
    "接続する場合は stage-site.sh への追加と実ページ検査、オーナーの採用判断が別途必要。" +
    "cat.js / daily-topic.js へは追記していない（既存ID・配列順は不変）。",
  checked_on: "2026-12-20",
  items: notesItems,
});

const draftItems = [
  ...read("data/lookup-src/waka-g1.json").items,
  ...read("data/lookup-src/waka-g2.json").items,
  ...read("data/lookup-src/waka-g3.json").items,
].sort((a, b) => a.number - b.number).map((d) => ({
  // koten連携キー（yama-books/koten poems.json の poemId/cardNo と同形）
  poemId: "p" + String(d.number).padStart(3, "0"),
  cardNo: d.number,
  ...d,
  meaning: d.gloss,
  keyTerms: [d.key_phrase],
  reviewStatus: d.status,
  koten_match: "author/kuはkoten固定版4555c386のpoems.jsonと一致（fixture突合済み）",
}));
write("evaluation/lookup/waka-gloss-drafts.json", {
  version: 1,
  production_connected: false,
  production_note:
    "未校閲の歌意案（評価用）。通常版の吹き出し・調べるパネルには接続しない。" +
    "採用にはオーナー校閲が別途必要。原文・作者は waka-catalog.js（koten固定版）通り。",
  checked_on: "2026-12-20",
  pending_verification: {
    source: "国語便覧『小倉百人一首』各歌項目（JapanKnowledgeSchool、2026-12-20参照）",
    status: "ログイン完了。統合担当がブラウザで各歌の解釈要点を独自要約の形で収集中。個別照合が済んだ歌からconfidence/statusを更新する。",
    reference_example: "第1番 https://school.japanknowledge.com/jks/display/?cids=&lid=52910VC105200（目次 lid=52910VC104900）",
    auxiliary: ["全文全訳古語辞典", "日本国語大辞典/デジタル大辞泉", "日本古典文学全集"],
    to_verify: [
      "歌意案72首（特にconfidence=mediumと解釈の分かれ目notes付き）の個別照合",
      "既存28首の歌意の再校閲",
      "照合結果は転載せず、独自要約の修正とconfidence/status更新のみに使う",
    ],
  },
  items: draftItems,
});

// Existing 28 glosses: review record extracted from production code.
const catSrc = fs.readFileSync(path.join(root, "cat.js"), "utf8");
const glossBlock = catSrc.match(/const WAKA_GLOSSES=Object\.freeze\(\{([\s\S]*?)\}\);/)[1];
const glosses = {};
for (const m of glossBlock.matchAll(/^\s(\d+):"([^"]*)"/gm)) glosses[Number(m[1])] = m[2];
const { WAKA_CHAINS } = require(path.join(root, "cat.js"));
const catalog = require(path.join(root, "waka-catalog.js"));
const byNumber = new Map(catalog.map((p) => [p.number, p]));
const review = [];
for (const w of inventory.waka) {
  if (w.gloss_status === "missing") continue;
  const chain = WAKA_CHAINS.find((c) => c.wakaNumber === w.number);
  const catalogText = byNumber.get(w.number).ku.join(" ");
  review.push({
    number: w.number,
    author: w.author,
    ku: w.ku,
    gloss_status: w.gloss_status,
    existing_gloss: w.gloss_status === "existing-gloss" ? glosses[w.number] : chain.lines[2],
    variant_note:
      chain && chain.lines[0] !== catalogText
        ? "既存chainの表記「" + chain.lines[0] + "」はcatalog表記と異なる。waka-credits.txtの通り従来表記を維持し、黙って直さない。"
        : "",
    review:
      "2026-12-20 M39校閲記録: 番号・作者・五句はkoten固定版fixtureと一致。歌意は現行の独自編集案として維持し、今回の増補では変更しない。解釈の再校閲はオーナー判断事項。",
    status: "existing-in-production",
  });
}
write("evaluation/lookup/waka-existing-review.json", {
  version: 1,
  checked_on: "2026-12-20",
  items: review,
});
console.log("notes", notesItems.length, "drafts", draftItems.length, "existing review", review.length);
