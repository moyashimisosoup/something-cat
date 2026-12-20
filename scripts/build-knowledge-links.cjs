"use strict";
// Builds data/knowledge-links.json from existing, already-sourced data only.
// No new facts are introduced here: every edge cites the record it came from.
// Production display is NOT connected yet (owner policy: deepen carefully).
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = path.join(__dirname, "..");
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
const CHECKED = "2026-12-20";
const TECHNIQUES = ["掛詞", "枕詞", "序詞", "縁語", "係り結び", "体言止め", "見立て", "擬人化", "本歌取り"];
const SEASONS = ["春", "夏", "秋", "冬"];

function sourceNodeId(label) {
  return "source:" + crypto.createHash("sha1").update(label).digest("hex").slice(0, 10);
}

function build() {
  const lookup = readJson("data/lookup-notes.json").items;
  const waka = [
    ...readJson("evaluation/lookup/waka-gloss-drafts.json").items,
    ...readJson("evaluation/lookup/waka-existing-review.json").items,
  ].sort((a, b) => a.number - b.number);
  const candidates = ["words", "organisms", "calendar"].flatMap((n) =>
    readJson(`data/candidates/${n}.json`).items.map((i) => ({ ...i, _file: n })));
  const relatedExisting = ["words", "organisms", "calendar"].flatMap((n) =>
    (readJson(`data/candidates/${n}.json`).related_existing || []).map((i) => ({ ...i, _file: n })));
  const anecdotes = readJson("data/anecdotes/inventory.json");
  const cat = require(path.join(ROOT, "cat.js"));

  const nodes = new Map();
  const edges = [];
  const addNode = (id, type, label, ref) => {
    if (!nodes.has(id)) nodes.set(id, { id, type, label, ref });
    return id;
  };
  const addEdge = (from, to, type, evidence, note, confidence = "high") => {
    edges.push({
      id: `${type}:${from}->${to}`,
      from, to, type,
      directed: type !== "same_term" && type !== "shared_term",
      note,
      evidence,
      confidence,
      reviewStatus: "candidate",
    });
  };
  const ev = (source_name, locator, url) => ({ source_name, locator, ...(url ? { url } : {}), checked_on: CHECKED });

  // Waka -> author, waka -> technique (from verification key_points / notes).
  for (const w of waka) {
    const wid = addNode(`waka:${w.poemId}`, "waka", `第${w.number}番`, { file: "evaluation/lookup", poemId: w.poemId, cardNo: w.cardNo });
    const aid = addNode(`author:${w.author}`, "author", w.author, { file: "evaluation/lookup", poemId: w.poemId });
    const vs = w.verification && w.verification.source;
    addEdge(wid, aid, "authored_by",
      ev(vs ? vs.name : "国語便覧『小倉百人一首』各歌項目（JapanKnowledgeSchool）", `第${w.number}番`, vs && vs.url),
      `第${w.number}番の作者は${w.author}。`);
    const hay = [w.notes, w.verification && w.verification.key_points].filter(Boolean).join(" ");
    for (const t of TECHNIQUES) {
      if (hay.includes(t)) {
        const tid = addNode(`technique:${t}`, "technique", t, { file: "docs/KNOWLEDGE_NETWORK.md" });
        addEdge(wid, tid, "uses_technique",
          ev(vs ? vs.name : "国語便覧『小倉百人一首』各歌項目（JapanKnowledgeSchool）", `第${w.number}番 解釈要点`, vs && vs.url),
          `第${w.number}番には${t}が見られる。`, w.confidence || "medium");
      }
    }
  }

  // Lookup words appearing in a waka gloss (shared term, panel-level only).
  for (const item of lookup) {
    for (const w of waka) {
      const gloss = w.meaning || w.existing_gloss || "";
      if (gloss.includes(item.label)) {
        const lid = addNode(`lookup:${item.id}`, item.category === "今日の言葉" ? "word" : "organism", item.label,
          { file: "data/lookup-notes.json", id: item.id });
        addEdge(lid, `waka:${w.poemId}`, "shared_term",
          ev("data/lookup-notes.json / 歌意データ", `${item.id} と第${w.number}番歌意`),
          `「${item.label}」は第${w.number}番の歌意にも出てくる。`, "medium");
      }
    }
    // Season via cat.js KIGO exact match.
    for (const k of cat.KIGO.filter((x) => x.text === item.label)) {
      const lid = addNode(`lookup:${item.id}`, "word", item.label, { file: "data/lookup-notes.json", id: item.id });
      const sid = addNode(`season:${k.season}`, "season", k.season, { file: "cat.js KIGO" });
      addEdge(lid, sid, "season_of", ev("cat.js KIGO", `「${item.label}」の季`), `「${item.label}」は${k.season}の季語。`);
    }
  }

  // Anecdote -> cited source (only source-linked records; pending ones excluded).
  for (const a of anecdotes) {
    if (a.review !== "source-linked" || !a.current_source) continue;
    const aid = addNode(`anecdote:${a.id}`, "anecdote", a.id, { file: "data/anecdotes/inventory.json", id: a.id });
    const sid = addNode(sourceNodeId(a.current_source), "source", a.current_source,
      { file: "data/anecdotes/inventory.json", id: a.id });
    addEdge(aid, sid, "sourced_from",
      ev(a.current_source, a.url_scope === "collection" ? "収録全体へのリンク" : "該当箇所", a.current_url || undefined),
      "この話には出典が付いている。", a.url_scope === "specific" ? "high" : "medium");
  }

  // Waka author appearing in an anecdote record (name match in text/source).
  for (const w of waka) {
    if (w.author.length < 3) continue; // 伊勢 vs 伊勢物語のような同名衝突を避ける
    for (const a of cat.ANECDOTES) {
      if ((a.text + a.source).includes(w.author)) {
        addEdge(`author:${w.author}`, addNode(`anecdote:${a.id}`, "anecdote", a.id,
          { file: "cat.js ANECDOTES", id: a.id }), "related_story",
          ev(a.source, `逸話 ${a.id}`, a.url || undefined),
          `${w.author}は逸話「${a.id}」にも出てくる。`, "medium");
      }
    }
  }

  // Candidate duplicates already judged same/variant of an existing term.
  for (const r of relatedExisting) {
    const label = r.term || r.name;
    const cid = addNode(`term:${label}`, "word", label, { file: `data/candidates/${r._file}.json`, related_existing: true });
    for (const ex of r.related_existing || []) {
      const eid = addNode(`term:${ex}`, "word", ex, { file: "cat.js / daily-topic.js" });
      if (cid !== eid) {
        addEdge(cid, eid, "same_term",
          ev(`data/candidates/${r._file}.json related_existing`, r.reason || label),
          `「${label}」と「${ex}」は同じ言葉の扱い。`, "medium");
      }
    }
  }

  // Candidate calendar/word/organism nodes are registered only when linked;
  // hold items never enter the network (unapproved mixing guard).
  void candidates;

  edges.sort((a, b) => a.id.localeCompare(b.id, "ja"));
  return {
    version: 1,
    production_connected: false,
    production_note: "知識ネットワークは設計・初期リンク段階。通常版表示へは未接続。接続はオーナー判断と表示設計を経てから。",
    checked_on: CHECKED,
    rights: "出典は資料として引用し、注記は独自要約。現代語訳・解説・辞典本文の転載は含まない。",
    nodes: [...nodes.values()].sort((a, b) => a.id.localeCompare(b.id, "ja")),
    edges,
  };
}

if (require.main === module) {
  const data = build();
  fs.writeFileSync(path.join(ROOT, "data/knowledge-links.json"),
    JSON.stringify(data, null, 1) + "\n");
  const byType = {};
  for (const e of data.edges) byType[e.type] = (byType[e.type] || 0) + 1;
  console.log(`nodes ${data.nodes.length} edges ${data.edges.length}`, byType);
}
module.exports = { build, TECHNIQUES, SEASONS, sourceNodeId };
