"use strict";
// M39: build the anecdote source inventory from cat.js ANECDOTES.
// The anecdote texts themselves are never rewritten here; this only
// classifies existing sources and flags link scope / missing URLs.
// Supplement proposals (data/anecdotes/supplement.json) are researched
// separately and merged by hand after verification.
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const { ANECDOTES } = require(path.join(ROOT, "cat.js"));

// Existing kind -> fact class (事実/伝承/文学作品内の出来事/推測).
const FACT_CLASS = {
  "史実": "事実",
  "本人の記録": "事実",
  "本人の回想": "事実",
  "史料の記述": "伝承",
  "古代の逸話": "伝承",
  "伝説": "伝承",
  "神話": "伝承",
  "昔話": "伝承",
  "寓話": "文学作品内の出来事",
  "古典説話": "文学作品内の出来事",
  "推測": "推測",
};

// URLs that point at a whole collection rather than the specific passage.
const COLLECTION_URLS = new Map([
  ["https://www.gutenberg.org/ebooks/28", "Project Gutenberg『Aesop's Fables』(Joseph Jacobs編) 全体へのリンク。個別の寓話へのアンカーなし"],
  ["https://www.koten.net/uji/", "『宇治拾遺物語』全体の目次ページへのリンク。個別話への直接リンクなし"],
  ["https://hgonzaemon.g1.xrea.com/turezuretext.html", "『徒然草』全文ページへのリンク。段へのアンカーなし"],
  ["https://classicstudies.jimdofree.com/%E5%BE%92%E7%84%B6%E8%8D%89/%E5%85%A8%E6%96%87/", "『徒然草』全文ページへのリンク。段へのアンカーなし"],
  ["https://herschelmuseum.org.uk/about/faqs/", "博物館FAQ全体へのリンク。該当項目へのアンカーなし"],
  ["https://ctext.org/shiji/qin-shi-huang-ben-ji", "『史記』秦始皇本紀の章全体へのリンク"],
]);

function urlScope(a) {
  if (!a.url) return "none";
  if (COLLECTION_URLS.has(a.url)) return "collection";
  if (/catalogue\.bnf\.fr/.test(a.url)) return "catalogue";
  return "specific";
}

function build() {
  return ANECDOTES.map((a) => ({
    id: a.id,
    kind: a.kind,
    fact_class: FACT_CLASS[a.kind] || "伝承",
    current_source: a.source,
    current_url: a.url || "",
    url_scope: urlScope(a),
    url_scope_note: COLLECTION_URLS.get(a.url) || "",
    review: a.review,
    needs_supplement: !a.url,
  }));
}

if (require.main === module) {
  const rows = build();
  const out = path.join(ROOT, "data/anecdotes/inventory.json");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(rows, null, 1) + "\n");
  const by = (k) => rows.reduce((m, r) => ((m[r[k]] = (m[r[k]] || 0) + 1), m), {});
  console.log("rows", rows.length);
  console.log("fact_class", by("fact_class"));
  console.log("url_scope", by("url_scope"));
  console.log("needs_supplement", rows.filter((r) => r.needs_supplement).length);
}

module.exports = { build, FACT_CLASS, COLLECTION_URLS };
