"use strict";
// Offline validator for data/knowledge-links.json.
// Checks: node/edge shape, references exist in source data, no duplicates,
// no self-loops, evidence on every edge, no unapproved (hold/pending) mixing,
// and that the file matches a fresh rebuild from sourced data.
const fs = require("node:fs");
const path = require("node:path");
const { build, TECHNIQUES, SEASONS } = require("./build-knowledge-links.cjs");

const ROOT = path.join(__dirname, "..");
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
const NODE_TYPES = new Set(["word", "waka", "author", "organism", "calendar", "anecdote", "anthology", "technique", "season", "source"]);
const EDGE_TYPES = new Set(["authored_by", "uses_technique", "sourced_from", "same_term", "shared_term", "season_of", "related_story", "anthology_of", "related_poem", "supplement"]);
const CONFIDENCE = new Set(["high", "medium", "low"]);

function registries() {
  const lookup = readJson("data/lookup-notes.json").items;
  const waka = [...readJson("evaluation/lookup/waka-gloss-drafts.json").items,
    ...readJson("evaluation/lookup/waka-existing-review.json").items];
  const anecdotes = readJson("data/anecdotes/inventory.json");
  const candidates = ["words", "organisms", "calendar"].flatMap((n) => readJson(`data/candidates/${n}.json`).items);
  return {
    lookupIds: new Set(lookup.map((i) => i.id)),
    poemIds: new Set(waka.map((i) => i.poemId)),
    authors: new Set(waka.map((i) => i.author)),
    anecdoteIds: new Set(anecdotes.map((i) => i.id)),
    pendingAnecdotes: new Set(anecdotes.filter((i) => i.review !== "source-linked").map((i) => i.id)),
    holdCandidateIds: new Set(candidates.filter((i) => i.status === "hold").map((i) => i.id)),
  };
}

function validate(data) {
  const errors = [];
  const reg = registries();
  if (!data || !Array.isArray(data.nodes) || !Array.isArray(data.edges)) return ["shape: nodes/edges arrays required"];
  if (data.production_connected !== false) errors.push("production_connected must stay false until display design is approved");
  const nodeIds = new Set();
  for (const n of data.nodes) {
    if (!n.id || nodeIds.has(n.id)) errors.push(`node duplicate/missing id: ${n.id}`);
    nodeIds.add(n.id);
    if (!NODE_TYPES.has(n.type)) errors.push(`node ${n.id} type invalid: ${n.type}`);
    if (!n.label) errors.push(`node ${n.id} label missing`);
    const [prefix, rest] = [n.id.slice(0, n.id.indexOf(":")), n.id.slice(n.id.indexOf(":") + 1)];
    if (prefix === "lookup" && !reg.lookupIds.has(rest)) errors.push(`node ${n.id} not in lookup-notes`);
    if (prefix === "waka" && !reg.poemIds.has(rest)) errors.push(`node ${n.id} not a known poemId`);
    if (prefix === "author" && !reg.authors.has(rest)) errors.push(`node ${n.id} not a waka author`);
    if (prefix === "anecdote" && !reg.anecdoteIds.has(rest)) errors.push(`node ${n.id} not in anecdote inventory`);
    if (prefix === "anecdote" && reg.pendingAnecdotes.has(rest)) errors.push(`node ${n.id} is pending-review anecdote (unapproved mixing)`);
    if (prefix === "candidate" && reg.holdCandidateIds.has(rest)) errors.push(`node ${n.id} is hold candidate (unapproved mixing)`);
    if (prefix === "technique" && !TECHNIQUES.includes(rest)) errors.push(`node ${n.id} technique not in allowlist`);
    if (prefix === "season" && !SEASONS.includes(rest)) errors.push(`node ${n.id} season invalid`);
  }
  const edgeIds = new Set();
  const seen = new Set();
  for (const e of data.edges) {
    if (!e.id || edgeIds.has(e.id)) errors.push(`edge duplicate/missing id: ${e.id}`);
    edgeIds.add(e.id);
    if (!EDGE_TYPES.has(e.type)) errors.push(`edge ${e.id} type invalid: ${e.type}`);
    if (!nodeIds.has(e.from)) errors.push(`edge ${e.id} from not a node: ${e.from}`);
    if (!nodeIds.has(e.to)) errors.push(`edge ${e.id} to not a node: ${e.to}`);
    if (e.from === e.to) errors.push(`edge ${e.id} self-loop`);
    const key = e.directed ? `${e.type}|${e.from}|${e.to}` : `${e.type}|${[e.from, e.to].sort().join("|")}`;
    if (seen.has(key)) errors.push(`edge ${e.id} duplicate relation`);
    seen.add(key);
    if (!e.note || e.note.length > 120) errors.push(`edge ${e.id} note missing/too long`);
    const evd = e.evidence || {};
    if (!evd.source_name || !evd.locator || !/^\d{4}-\d{2}-\d{2}$/.test(evd.checked_on || "")) {
      errors.push(`edge ${e.id} evidence incomplete`);
    }
    if (evd.url) { try { new URL(evd.url); } catch { errors.push(`edge ${e.id} evidence url invalid`); } }
    if (!CONFIDENCE.has(e.confidence)) errors.push(`edge ${e.id} confidence invalid`);
    if (e.reviewStatus !== "candidate") errors.push(`edge ${e.id} reviewStatus must be candidate at this stage`);
  }
  // Deterministic rebuild must match (guards hand-edited unsourced edges).
  const fresh = build();
  if (JSON.stringify(fresh.edges) !== JSON.stringify(data.edges) ||
      JSON.stringify(fresh.nodes) !== JSON.stringify(data.nodes)) {
    errors.push("data/knowledge-links.json differs from rebuild; run scripts/build-knowledge-links.cjs");
  }
  return errors;
}

function validateTrivia(trivia, data) {
  const errors = [];
  if (!trivia || !Array.isArray(trivia.items)) return ["trivia shape: items array required"];
  if (trivia.production_connected !== false) errors.push("trivia production_connected must stay false at this stage");
  const reg = registries();
  const nodeIds = new Set((data ? data.nodes : []).map((n) => n.id));
  const ids = new Set();
  for (const t of trivia.items) {
    if (!/^trivia-[a-z0-9-]+$/.test(t.id || "") || ids.has(t.id)) errors.push(`trivia duplicate/bad id: ${t.id}`);
    ids.add(t.id);
    if (!t.title || !t.reading || !t.category) errors.push(`trivia ${t.id} title/reading/category missing`);
    if (!t.fact || t.fact.length > 160) errors.push(`trivia ${t.id} fact missing/too long`);
    if (!t.cat_line || t.cat_line.length > 60) errors.push(`trivia ${t.id} cat_line missing/too long`);
    if (t.fact && t.cat_line && t.fact.includes(t.cat_line)) errors.push(`trivia ${t.id} cat voice must stay separate from fact`);
    const src = t.source || {};
    if (!src.name || !src.locator || !/^\d{4}-\d{2}-\d{2}$/.test(src.checked_on || "")) errors.push(`trivia ${t.id} source incomplete`);
    if (!CONFIDENCE.has(t.confidence)) errors.push(`trivia ${t.id} confidence invalid`);
    if (t.reviewStatus !== "candidate") errors.push(`trivia ${t.id} reviewStatus must be candidate at this stage`);
    for (const r of t.related || []) {
      const ok = nodeIds.has(r) || (r.startsWith("lookup:") && reg.lookupIds.has(r.slice(7))) ||
        (r.startsWith("waka:") && reg.poemIds.has(r.slice(5)));
      if (!ok) errors.push(`trivia ${t.id} related not found: ${r}`);
    }
  }
  return errors;
}

if (require.main === module) {
  const data = readJson("data/knowledge-links.json");
  const errors = [...validate(data), ...validateTrivia(readJson("data/trivia.json"), data)];
  const byType = {};
  for (const e of data.edges) byType[e.type] = (byType[e.type] || 0) + 1;
  console.log(`knowledge links: nodes ${data.nodes.length} edges ${data.edges.length}`, byType);
  if (errors.length) { console.error(errors.map((e) => " - " + e).join("\n")); process.exit(1); }
  console.log("OK: no validation errors");
}
module.exports = { validate, validateTrivia };
