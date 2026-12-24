"use strict";
// Builds knowledge-data.js (production trial) from the shared JSON materials.
// Only candidate items are included; hold items never reach the display path.
// Related edges are narrowed to one per node at build time (deterministic),
// preferring story/term links over technique links. authored_by is already
// in the panel label, and sourced_from
// edges are source citations, not cat speech, so they are not related lines.
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
// display_skip: the material stays in data/, but the same content is already
// spoken elsewhere (daily word or another item), so it is not displayed.
const candidate = (items) => items.filter((i) => i.status === "candidate" && !i.display_skip);
// topic: short spoken name. title may be a full statement and stays the panel heading.
const spoken = (i) => (i.topic ? { topic: i.topic } : {});

const items = [];
for (const i of candidate(read("data/trivia/trivia.json").items)) {
  items.push({ id: "knowledge:" + i.id, pool: "trivia", title: i.title, ...spoken(i), reading: i.reading || null,
    category: i.category, fact: i.fact, catLine: i.cat_line,
    source: i.source ? i.source.name : null, reference: i.source ? i.source.url || null : null,
    relatedIds: i.related || [] });
}
for (const file of ["data/trivia/trivia-nature.json", "data/trivia/trivia-culture.json", "data/trivia/trivia-life.json"]) {
  for (const i of candidate(read(file).items)) {
    items.push({ id: "knowledge:" + i.id, pool: "trivia", title: i.title, ...spoken(i), reading: i.reading || null,
      category: i.category, fact: i.fact, catLine: i.cat_line,
      source: i.source ? i.source.name : null, reference: i.source ? i.source.url || null : null,
      relatedIds: i.related || [] });
  }
}
for (const i of candidate(read("data/trivia/trivia-broad.json").items)) {
  items.push({ id: "knowledge:" + i.id, pool: "trivia", title: i.title, ...spoken(i), reading: i.reading || null,
    category: i.category, fact: i.fact, catLine: i.cat_line,
    source: i.source ? i.source.name : null, reference: i.source ? i.source.url || null : null,
    relatedIds: i.related || [] });
}
for (const i of candidate(read("data/fish-stories.json").items)) {
  items.push({ id: "knowledge:" + i.id, pool: "fish", title: i.title, ...spoken(i), reading: null,
    category: "魚の話・" + i.category, fact: i.fact, catLine: i.cat_line,
    source: i.source ? i.source.name : null, reference: i.source ? i.source.url || null : null,
    relatedIds: i.related || [] });
}
for (const i of candidate(read("data/philosophy/philosophers.json").items)) {
  const quote = (i.quotes || [])[0];
  const fact = [i.intro, quote ? "言葉の説明：" + quote.paraphrase + (quote.note ? "（" + quote.note + "）" : "") : null,
    i.anecdote ? "逸話（" + i.anecdote.fact_class + "）：" + i.anecdote.summary : null].filter(Boolean).join("\n\n");
  items.push({ id: "knowledge:" + i.id, pool: "philosophy", title: i.name, reading: i.reading || null,
    category: "哲学者・" + i.era, fact, catLine: i.cat_line,
    source: i.source ? i.source.name : null, reference: i.source ? i.source.url || null : null,
    relatedIds: (i.related || []).map((r) => "knowledge:" + r) });
}

// Node labels for related lines.
const links = read("data/knowledge-links.json");
const labels = new Map(links.nodes.map((n) => [n.id, n.label]));
for (const i of items) labels.set(i.id, i.title);
const notes = read("data/lookup-notes.json").items;
for (const n of notes) labels.set("lookup:" + n.id, n.label);
// Anecdote node labels are slugs; use the authored panel labels from cat.js.
const catJs = fs.readFileSync(path.join(root, "cat.js"), "utf8");
for (const m of catJs.matchAll(/"([a-z0-9-]+)": \{\s*"label": "([^"]+)"/g)) {
  labels.set("anecdote:" + m[1], m[2]);
}

// One related edge per node, deterministic.
const TYPE_RANK = { related_story: 0, shared_term: 1, same_term: 2, uses_technique: 3, season_of: 5 };
const edges = [...links.edges, ...read("data/knowledge-links-anecdotes.json").edges]
  .filter((e) => e.reviewStatus === "candidate" && TYPE_RANK[e.type] !== undefined);
const related = {};
function consider(nodeId, otherId, type, note, evidence, confidence) {
  const rank = TYPE_RANK[type] * 10 + (confidence === "high" ? 0 : 1);
  const cur = related[nodeId];
  if (cur && cur.rank <= rank) return;
  const other = labels.get(otherId) || otherId.replace(/^[a-z]+:/, "");
  related[nodeId] = { rank, other, type, note: note || null,
    evidence: evidence ? [evidence.source_name, evidence.locator].filter(Boolean).join("・") : null,
    confidence: confidence || null };
}
for (const e of edges) {
  consider(e.from, e.to, e.type, e.note, e.evidence, e.confidence);
  if (!e.directed) consider(e.to, e.from, e.type, e.note, e.evidence, e.confidence);
}
// Item-level related fields (trivia / fish / philosophy) fill gaps only.
for (const i of items) {
  if (related[i.id]) continue;
  const target = (i.relatedIds || []).find((r) => (labels.has(r) || r.startsWith("knowledge:")) && labels.get(r) !== i.title);
  if (!target) continue;
  const other = labels.get(target) || target.replace(/^knowledge:/, "");
  related[i.id] = { rank: 60, other, type: "related", note: null, evidence: null, confidence: null };
}
// Poets are linked to every relative or teacher on record; the panel shows one a day.
const authors = {};
const authorLinks = read("data/waka-author-links.json");
for (const l of authorLinks.items) {
  if (l.reviewStatus !== "reviewed") continue;
  const add = (node, line) => (authors["waka:" + node.poemId] ||= []).push({ line, summary: l.summary });
  add(l.from, l.cat_note.replace(/[「」]/g, ""));
  add(l.to, l.cat_note_reverse.replace(/[「」]/g, ""));
}
for (const v of Object.values(related)) delete v.rank;
for (const i of items) delete i.relatedIds;

const data = { version: 1, adoptedOn: "2026-12-21", items, related, authors };
const body = JSON.stringify(data);
const out = `"use strict";
// Generated by scripts/build-knowledge-data.cjs from data/trivia/*.json,
// data/fish-stories.json, data/philosophy/philosophers.json and the
// candidate edges in data/knowledge-links*.json. Candidate items only;
// hold items are excluded. Sources cited, summaries are original.
(function(root){const data=${body};
if(typeof module!=="undefined"&&module.exports)module.exports=data;else root.CAT_KNOWLEDGE_DATA=data;
})(typeof globalThis!=="undefined"?globalThis:this);
`;
fs.writeFileSync(path.join(root, "knowledge-data.js"), out);
console.log("knowledge items", items.length,
  { trivia: items.filter((i) => i.pool === "trivia").length,
    fish: items.filter((i) => i.pool === "fish").length,
    philosophy: items.filter((i) => i.pool === "philosophy").length },
  "related nodes", Object.keys(related).length, "poets with links", Object.keys(authors).length);
