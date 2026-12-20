"use strict";
// Offline validator for unit3 outputs:
// data/anecdotes/link-replacements.json and data/knowledge-links-anecdotes.json.
// Checks shape, references exist, no duplicates/self-loops, evidence present,
// proposals cover every collection-scope anecdote, production stays disconnected.
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.join(__dirname, "..");
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));

function validate() {
  const errors = [];
  const inventory = readJson("data/anecdotes/inventory.json");
  const invIds = new Set(inventory.map((i) => i.id));
  const collectionIds = new Set(inventory.filter((i) => i.url_scope === "collection").map((i) => i.id));
  const lookupIds = new Set(readJson("data/lookup-notes.json").items.map((i) => i.id));
  const poemIds = new Set([...readJson("evaluation/lookup/waka-gloss-drafts.json").items,
    ...readJson("evaluation/lookup/waka-existing-review.json").items].map((i) => i.poemId));

  const repl = readJson("data/anecdotes/link-replacements.json");
  if (repl.production_connected !== false) errors.push("link-replacements production_connected must stay false");
  const seen = new Set();
  for (const p of repl.proposals || []) {
    if (!invIds.has(p.id)) errors.push(`proposal unknown id: ${p.id}`);
    if (seen.has(p.id)) errors.push(`proposal duplicate: ${p.id}`);
    seen.add(p.id);
    if (!/^https?:\/\//.test(p.proposed_url || "")) errors.push(`proposal ${p.id} url invalid`);
    if (!p.locator || !p.verification || !p.checked_on) errors.push(`proposal ${p.id} evidence missing`);
    if (!["high", "medium", "low"].includes(p.confidence)) errors.push(`proposal ${p.id} confidence invalid`);
    if (p.current_scope === "collection" && p.proposed_scope === "specific" && p.proposed_url === p.current_url)
      errors.push(`proposal ${p.id} claims specific but url unchanged`);
  }
  for (const id of collectionIds) if (!seen.has(id)) errors.push(`collection anecdote not covered: ${id}`);
  for (const id of ["hanshan", "tsuru"]) if (!seen.has(id)) errors.push(`supplement proposal missing: ${id}`);

  const links = readJson("data/knowledge-links-anecdotes.json");
  if (links.production_connected !== false) errors.push("knowledge-links-anecdotes production_connected must stay false");
  const edgeIds = new Set();
  const pairs = new Set();
  const known = (node) => {
    const [prefix, rest] = [node.slice(0, node.indexOf(":")), node.slice(node.indexOf(":") + 1)];
    if (prefix === "anecdote") return invIds.has(rest);
    if (prefix === "lookup") return lookupIds.has(rest);
    if (prefix === "waka") return poemIds.has(rest);
    return false;
  };
  for (const e of links.edges || []) {
    if (edgeIds.has(e.id)) errors.push(`edge duplicate: ${e.id}`);
    edgeIds.add(e.id);
    if (e.from === e.to) errors.push(`edge self-loop: ${e.id}`);
    if (!known(e.from)) errors.push(`edge from unknown: ${e.from}`);
    if (!known(e.to)) errors.push(`edge to unknown: ${e.to}`);
    const pair = [e.from, e.to].sort().join("|");
    if (pairs.has(pair)) errors.push(`edge duplicate pair: ${pair}`);
    pairs.add(pair);
    if (!e.relation || !e.evidence || !e.evidence.source_name || !e.evidence.checked_on)
      errors.push(`edge ${e.id} evidence missing`);
    if (!["high", "medium", "low"].includes(e.confidence)) errors.push(`edge ${e.id} confidence invalid`);
  }
  return { errors, proposals: (repl.proposals || []).length, edges: (links.edges || []).length };
}

if (require.main === module) {
  const { errors, proposals, edges } = validate();
  if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
  console.log(`holds/anecdotes OK: ${proposals} link proposals, ${edges} related-story edges`);
}
module.exports = { validate };
