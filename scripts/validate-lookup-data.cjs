"use strict";
// M39 offline validator for lookup notes + waka gloss drafts.
// Checks: missing/duplicate ids, missing readings, URL shape, missing
// sources, circular references (related ids), display length, waka number
// errors against the koten fixture, and unapproved data leaking into the
// production-connected set. No network access (see check-lookup-links.cjs).
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const MAX = { summary: 90, example: 60, gloss: 110, key_phrase: 24, notes: 160 };

function load(rel) {
  return JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
}
function isUrl(u) {
  try { const x = new URL(u); return x.protocol === "https:"; } catch { return false; }
}

function validate({ inventory, notes, drafts, fixture, stageScript, existingReview }) {
  const errors = [];
  const err = (m) => errors.push(m);

  // --- 59 lookup notes ---
  const expected = new Map(inventory.items.map((i) => [i.id, i]));
  const seen = new Set();
  for (const item of notes.items || []) {
    if (!expected.has(item.id)) err("unknown id: " + item.id);
    if (seen.has(item.id)) err("duplicate id: " + item.id);
    seen.add(item.id);
    const exp = expected.get(item.id);
    if (exp && item.label !== exp.label) err(item.id + " label mismatch: " + item.label + " != " + exp.label);
    if (exp && item.category !== exp.category) err(item.id + " category mismatch");
    if (!["candidate", "hold", "approved"].includes(item.status)) err(item.id + " bad status: " + item.status);
    if (item.status === "hold") {
      if (!item.hold_reason) err(item.id + " hold without hold_reason");
      continue;
    }
    if (!item.reading || !/^[ぁ-んー・]+$/.test(item.reading)) err(item.id + " missing/invalid reading");
    for (const f of ["summary", "example"]) {
      if (!item[f]) err(item.id + " missing " + f);
      else if ([...item[f]].length > MAX[f]) err(item.id + " " + f + " too long (" + [...item[f]].length + ">" + MAX[f] + ")");
    }
    if (!item.source || !item.source.name) err(item.id + " missing source name");
    if (!item.source || !isUrl(item.source.url || "")) err(item.id + " missing/invalid source url");
    if (!item.checked_on || !/^\d{4}-\d{2}-\d{2}$/.test(item.checked_on)) err(item.id + " bad checked_on");
    if (!item.rights) err(item.id + " missing rights");
    if (!["high", "medium", "low"].includes(item.confidence)) err(item.id + " bad confidence");
  }
  for (const id of expected.keys()) if (!seen.has(id)) err("missing id: " + id);

  // circular references via optional related[]
  const related = new Map((notes.items || []).map((i) => [i.id, i.related || []]));
  for (const [id, rels] of related) for (const r of rels) if (!expected.has(r)) err(id + " related unknown: " + r);
  const visiting = new Set(), done = new Set();
  const dfs = (id) => {
    if (done.has(id)) return;
    if (visiting.has(id)) { err("circular related reference at " + id); return; }
    visiting.add(id);
    for (const r of related.get(id) || []) dfs(r);
    visiting.delete(id); done.add(id);
  };
  for (const id of related.keys()) dfs(id);

  // unapproved data must not be production-connected: stage-site.sh must not
  // copy data/ or evaluation/lookup while items are candidate/unreviewed.
  const anyUnapproved =
    (notes.items || []).some((i) => i.status !== "approved") ||
    (drafts.items || []).some((i) => i.status !== "approved");
  if (anyUnapproved && stageScript && /lookup-notes|waka-gloss-drafts|data\//.test(stageScript)) {
    err("stage-site.sh publishes unapproved lookup data");
  }
  if (notes.production_connected && (notes.items || []).some((i) => i.status !== "approved")) {
    err("lookup-notes marked production_connected with unapproved items");
  }

  // --- waka drafts (72 missing) + fixture reconciliation (100) ---
  const fixtureByNumber = new Map(fixture.poems.map((p) => [p.number, p]));
  if (fixture.poems.length !== 100) err("fixture must have 100 poems");
  const missing = inventory.waka.filter((w) => w.gloss_status === "missing").map((w) => w.number);
  const draftSeen = new Set();
  for (const d of drafts.items || []) {
    if (draftSeen.has(d.number)) err("duplicate draft number: " + d.number);
    draftSeen.add(d.number);
    if (!missing.includes(d.number)) err("draft for non-missing number: " + d.number);
    const f = fixtureByNumber.get(d.number);
    if (!f) { err("draft number not in fixture: " + d.number); continue; }
    if (d.author !== f.author) err(d.number + " author mismatch vs fixture");
    if (JSON.stringify(d.ku) !== JSON.stringify(f.ku)) err(d.number + " ku mismatch vs fixture");
    if (!d.gloss) err(d.number + " missing gloss");
    else if ([...d.gloss].length > MAX.gloss) err(d.number + " gloss too long");
    if (!d.key_phrase) err(d.number + " missing key_phrase");
    else if ([...d.key_phrase].length > MAX.key_phrase) err(d.number + " key_phrase too long");
    if (d.notes && [...d.notes].length > MAX.notes) err(d.number + " notes too long");
    if (d.source && !isUrl(d.source.url || "")) err(d.number + " invalid source url");
    if (!["high", "medium", "low"].includes(d.confidence)) err(d.number + " bad confidence");
    if (d.status !== "unreviewed") err(d.number + " draft status must stay unreviewed until owner review");
    // Kokugo-binran verification record (2026-12-20): source cited per poem,
    // meaning stays an original summary, reviewStatus stays unreviewed.
    const v = d.verification;
    if (!v || v.status !== "国語便覧照合済み") err(d.number + " missing kokugo-binran verification");
    else {
      if (!["aligned", "revised"].includes(v.result)) err(d.number + " bad verification result");
      if (!v.source || !isUrl(v.source.url || "") || !/lid=52910VC\d+/.test(v.source.url)) err(d.number + " bad verification source url");
      if (!v.checked_on || !/^\d{4}-\d{2}-\d{2}$/.test(v.checked_on)) err(d.number + " bad verification checked_on");
    }
    if (d.reviewStatus !== "unreviewed") err(d.number + " reviewStatus must stay unreviewed until owner review");
  }
  if (drafts.pending_verification) err("drafts pending_verification must be resolved after kokugo-binran check");
  for (const r of (existingReview && existingReview.items) || []) {
    const v = r.verification;
    if (!v || v.status !== "国語便覧照合済み" || !v.source || !isUrl(v.source.url || "")) {
      err(r.number + " existing review missing kokugo-binran verification");
    }
  }
  for (const n of missing) if (!draftSeen.has(n)) err("missing draft for number: " + n);

  // catalog vs fixture (all 100)
  for (const w of inventory.waka) {
    const f = fixtureByNumber.get(w.number);
    if (!f) { err("inventory waka not in fixture: " + w.number); continue; }
    if (w.author !== f.author || JSON.stringify(w.ku) !== JSON.stringify(f.ku)) {
      err("catalog/fixture mismatch at " + w.number);
    }
  }
  return errors;
}

function main() {
  const errors = validate({
    inventory: load("data/lookup-inventory.json"),
    notes: load("data/lookup-notes.json"),
    drafts: load("evaluation/lookup/waka-gloss-drafts.json"),
    fixture: load("evaluation/lookup/fixtures/koten-poems-reduced.json"),
    existingReview: load("evaluation/lookup/waka-existing-review.json"),
    stageScript: fs.readFileSync(path.join(root, "scripts/stage-site.sh"), "utf8"),
  });
  if (errors.length) {
    console.error(errors.map((e) => "ERROR " + e).join("\n"));
    process.exit(1);
  }
  console.log("lookup data OK");
}
if (require.main === module) main();
module.exports = { validate };
