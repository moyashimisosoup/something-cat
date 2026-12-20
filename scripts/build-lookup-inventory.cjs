"use strict";
// M39: build the lookup inventory (existing 59 items + 100 waka) from the
// production sources, without editing them. Output: data/lookup-inventory.json
// IDs are position-derived and frozen: word-N / fish-N / animal-N follow the
// array order in daily-topic.js and must never be reordered.
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");

function parseArray(src, name) {
  const m = src.match(new RegExp("const " + name + "=Object\\.freeze\\(\\[(.*?)\\]\\)|const " + name + "=\\[(.*?)\\];", "s"));
  if (!m) throw new Error("array not found: " + name);
  return JSON.parse("[" + (m[1] || m[2]) + "]");
}

function build() {
  const daily = fs.readFileSync(path.join(root, "daily-topic.js"), "utf8");
  const cat = fs.readFileSync(path.join(root, "cat.js"), "utf8");
  const words = parseArray(daily, "DAILY_WORDS");
  const fish = parseArray(daily, "FISH");
  const animals = parseArray(daily, "ANIMALS");
  const items = [
    ...words.map((label, i) => ({ id: "word-" + i, category: "今日の言葉", label, index: i, missing: ["reading", "summary", "example", "source"] })),
    ...fish.map((label, i) => ({ id: "fish-" + i, category: "魚", label, index: i, missing: ["reading", "summary", "example", "source"] })),
    ...animals.map((label, i) => ({ id: "animal-" + i, category: "生き物", label, index: i, missing: ["reading", "summary", "example", "source"] })),
  ];
  const glossBlock = cat.match(/const WAKA_GLOSSES=Object\.freeze\(\{([\s\S]*?)\}\);/);
  const glossNumbers = [...glossBlock[1].matchAll(/^\s(\d+):/gm)].map((m) => Number(m[1]));
  const chainNumbers = [...cat.matchAll(/"wakaNumber": (\d+)/g)].map((m) => Number(m[1]));
  const catalog = require(path.join(root, "waka-catalog.js"));
  const waka = catalog.map((p) => ({
    number: p.number,
    author: p.author,
    ku: p.ku,
    gloss_status: chainNumbers.includes(p.number)
      ? "existing-chain"
      : glossNumbers.includes(p.number)
        ? "existing-gloss"
        : "missing",
    search: "百人一首 " + p.number + "番 " + p.author + " " + p.ku[0] + " 意味",
    source: "waka-credits.txt (koten fixed revision 4555c386, CC BY 4.0; text public domain)",
  }));
  return {
    version: 1,
    generated_from: ["daily-topic.js", "cat.js (WAKA_GLOSSES / CHAINS)", "waka-catalog.js", "waka-credits.txt"],
    note: "不足表。既存IDは配列位置由来で固定し、並べ替えない。wordForは語数で剰余を取るため、語の直接追記は旧日の表示を変える。新語は比較版から試す。",
    counts: {
      words: words.length,
      fish: fish.length,
      animals: animals.length,
      total59: items.length,
      waka_total: waka.length,
      waka_existing_chain: waka.filter((w) => w.gloss_status === "existing-chain").length,
      waka_existing_gloss: waka.filter((w) => w.gloss_status === "existing-gloss").length,
      waka_missing_gloss: waka.filter((w) => w.gloss_status === "missing").length,
    },
    items,
    waka,
  };
}

if (require.main === module) {
  const out = path.join(root, "data", "lookup-inventory.json");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(build(), null, 1) + "\n");
  console.log("wrote", path.relative(root, out));
}
module.exports = { build };
