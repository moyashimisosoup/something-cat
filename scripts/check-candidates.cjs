"use strict";
// M39 offline validator for candidate data (words / organisms / calendar)
// and the anecdote source inventory. No network access: link liveness is
// checked separately by scripts/check-candidate-links.cjs (manual run).
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));

const STATUSES = new Set(["candidate", "hold"]);
const CONFIDENCE = new Set(["high", "medium", "low"]);
const FACT_CLASSES = new Set(["事実", "伝承", "文学作品内の出来事", "推測"]);

function isUrl(s) {
  if (typeof s !== "string" || !s) return false;
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

function validDate(y, m, d) {
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return false;
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function checkCommon(item, errors, where) {
  const at = `${where}:${item && item.id ? item.id : "(no id)"}`;
  if (!item || typeof item !== "object") { errors.push(`${at} not an object`); return; }
  if (!/^cand-(word|org|cal)-[a-z0-9-]+$/.test(item.id || "")) errors.push(`${at} id format`);
  if (!item.category) errors.push(`${at} category missing`);
  if (!item.reading) errors.push(`${at} reading missing`);
  if (!item.summary || item.summary.length < 8) errors.push(`${at} summary missing/short`);
  if (item.summary && item.summary.length > 160) errors.push(`${at} summary too long (${item.summary.length})`);
  if (!STATUSES.has(item.status)) errors.push(`${at} status invalid: ${item.status}`);
  if (!CONFIDENCE.has(item.confidence)) errors.push(`${at} confidence invalid: ${item.confidence}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(item.checked_at || "")) errors.push(`${at} checked_at format`);
  if (!item.rights) errors.push(`${at} rights missing`);
  if (item.status === "candidate") {
    if (!item.source_name) errors.push(`${at} candidate without source_name`);
    if (!isUrl(item.source_url)) errors.push(`${at} candidate without valid source_url`);
    if (!item.source_locator) errors.push(`${at} candidate without source_locator`);
  }
  if (item.status === "hold") {
    if (!item.hold_reason) errors.push(`${at} hold without hold_reason`);
    if (!item.next_check) errors.push(`${at} hold without next_check`);
  }
}

function validateCandidates({ words, organisms, calendar }, existing) {
  const errors = [];
  const all = [
    ...words.map((x) => [x, "words"]),
    ...organisms.map((x) => [x, "organisms"]),
    ...calendar.map((x) => [x, "calendar"]),
  ];
  const ids = new Set();
  for (const [item, where] of all) {
    checkCommon(item, errors, where);
    if (ids.has(item.id)) errors.push(`${where}:${item.id} duplicate id`);
    ids.add(item.id);
    if (existing.ids.has(item.id)) errors.push(`${where}:${item.id} collides with existing id`);
  }
  // Words: must not duplicate existing vocabulary / daily words.
  const seenTerms = new Set();
  for (const w of words) {
    if (!w.term) { errors.push(`words:${w.id} term missing`); continue; }
    if (seenTerms.has(w.term)) errors.push(`words:${w.id} duplicate term ${w.term}`);
    seenTerms.add(w.term);
    if (w.status === "candidate" && existing.vocab.has(w.term)) {
      errors.push(`words:${w.id} term already in existing vocabulary: ${w.term}`);
    }
    if (w.related_existing && !existing.vocab.has(w.related_existing)) {
      errors.push(`words:${w.id} related_existing not found: ${w.related_existing}`);
    }
  }
  // Organisms: must not duplicate existing animals / fish names.
  const seenNames = new Set();
  for (const o of organisms) {
    if (!o.name) { errors.push(`organisms:${o.id} name missing`); continue; }
    if (seenNames.has(o.name)) errors.push(`organisms:${o.id} duplicate name ${o.name}`);
    seenNames.add(o.name);
    if (o.status === "candidate" && existing.organisms.has(o.name)) {
      errors.push(`organisms:${o.id} name already existing: ${o.name}`);
    }
  }
  // Calendar: valid dates, no duplicate label/date with existing topics.
  const seenCal = new Set();
  for (const c of calendar) {
    if (!c.label) { errors.push(`calendar:${c.id} label missing`); continue; }
    if (!c.date_kind) errors.push(`calendar:${c.id} date_kind missing`);
    if (!c.date_basis) errors.push(`calendar:${c.id} date_basis missing`);
    if (c.status === "candidate") {
      if (!validDate(c.year, c.month, c.day)) {
        errors.push(`calendar:${c.id} invalid date ${c.year}-${c.month}-${c.day}`);
      }
      const key = `${c.label}|${c.month}-${c.day}`;
      if (seenCal.has(key)) errors.push(`calendar:${c.id} duplicate label/date`);
      seenCal.add(key);
      if (existing.topicLabels.has(c.label)) {
        errors.push(`calendar:${c.id} label already in existing topics: ${c.label}`);
      }
    } else if (c.year != null && !validDate(c.year, c.month, c.day)) {
      errors.push(`calendar:${c.id} hold with invalid date`);
    }
  }
  return errors;
}

function validateAnecdotes(inventory, supplement, anecdotes) {
  const errors = [];
  const byId = new Map(anecdotes.map((a) => [a.id, a]));
  if (inventory.length !== anecdotes.length) {
    errors.push(`inventory rows ${inventory.length} != anecdotes ${anecdotes.length}`);
  }
  const seen = new Set();
  for (const row of inventory) {
    if (seen.has(row.id)) errors.push(`inventory duplicate ${row.id}`);
    seen.add(row.id);
    const a = byId.get(row.id);
    if (!a) { errors.push(`inventory unknown id ${row.id}`); continue; }
    if (row.current_source !== a.source) errors.push(`inventory ${row.id} source drift`);
    if ((row.current_url || "") !== (a.url || "")) errors.push(`inventory ${row.id} url drift`);
    if (!FACT_CLASSES.has(row.fact_class)) errors.push(`inventory ${row.id} fact_class invalid`);
    if (row.current_url && !isUrl(row.current_url)) errors.push(`inventory ${row.id} url format`);
    if (!["specific", "collection", "catalogue", "none"].includes(row.url_scope)) {
      errors.push(`inventory ${row.id} url_scope invalid`);
    }
    if (!row.current_url && row.url_scope !== "none") {
      errors.push(`inventory ${row.id} url_scope must be none without url`);
    }
  }
  for (const a of anecdotes) if (!seen.has(a.id)) errors.push(`inventory missing ${a.id}`);
  const supSeen = new Set();
  for (const s of supplement) {
    if (supSeen.has(s.id)) errors.push(`supplement duplicate ${s.id}`);
    supSeen.add(s.id);
    if (!byId.has(s.id)) errors.push(`supplement unknown id ${s.id}`);
    if (!FACT_CLASSES.has(s.fact_class)) errors.push(`supplement ${s.id} fact_class invalid`);
    if (s.status === "verified") {
      if (!isUrl(s.proposed_url)) errors.push(`supplement ${s.id} verified without valid url`);
      if (!s.proposed_source) errors.push(`supplement ${s.id} verified without proposed_source`);
      if (!["specific", "collection", "catalogue"].includes(s.url_scope)) {
        errors.push(`supplement ${s.id} url_scope invalid`);
      }
    } else if (s.status === "hold") {
      if (!s.hold_reason || !s.next_check) errors.push(`supplement ${s.id} hold without reason/next_check`);
    } else {
      errors.push(`supplement ${s.id} status invalid: ${s.status}`);
    }
  }
  return errors;
}

function loadExisting() {
  const cat = require(path.join(ROOT, "cat.js"));
  const daily = require(path.join(ROOT, "daily-topic.js"));
  const vocab = new Set([...(cat.WORDS || []), ...(cat.OLD_WORDS || []), ...(cat.FOREIGN_WORDS || [])]);
  // DAILY_WORDS is not exported; recover via wordFor over one full cycle.
  for (let d = 0; d < 400; d++) {
    const t = daily.wordFor(d);
    if (typeof t === "string") vocab.add(t);
  }
  const organisms = new Set((cat.FISH || []).map((f) => f.name));
  // ANIMALS/FISH daily lists are not exported; known 12+16 from source are
  // covered by checking candidate names against cat.js FISH and, for the
  // daily animals, the fixed list below mirrored from daily-topic.js.
  for (const n of ["カピバラ", "ラッコ", "ペンギン", "ハリネズミ", "カワセミ", "カモノハシ",
    "ツバメ", "フクロウ", "ヤマネ", "モモンガ", "ハクセキレイ", "カワウソ",
    "鯵", "鰯", "鰹", "鮭", "鯛", "鯖", "鰤", "鱈", "鮎", "鰈", "平目", "秋刀魚", "鱒", "鰆", "鱸", "鱧"]) {
    organisms.add(n);
  }
  return {
    vocab,
    organisms,
    ids: new Set([
      ...daily.TOPICS.map((t) => t.id),
      ...cat.ANECDOTES.map((a) => a.id),
    ]),
    topicLabels: new Set(daily.TOPICS.map((t) => t.label)),
    anecdotes: cat.ANECDOTES,
  };
}

function counts(list) {
  return {
    total: list.length,
    candidate: list.filter((x) => x.status === "candidate").length,
    hold: list.filter((x) => x.status === "hold").length,
  };
}

const itemsOf = (rel) => {
  const d = readJson(rel);
  return Array.isArray(d) ? d : d.items;
};

function main() {
  const words = itemsOf("data/candidates/words.json");
  const organisms = itemsOf("data/candidates/organisms.json");
  const calendar = itemsOf("data/candidates/calendar.json");
  const inventory = readJson("data/anecdotes/inventory.json");
  const supplement = readJson("data/anecdotes/supplement.json");
  const existing = loadExisting();
  const errors = [
    ...validateCandidates({ words, organisms, calendar }, existing),
    ...validateAnecdotes(inventory, supplement, existing.anecdotes),
  ];
  console.log("words", counts(words));
  console.log("organisms", counts(organisms));
  console.log("calendar", counts(calendar));
  console.log("anecdote inventory", inventory.length,
    "supplement verified", supplement.filter((s) => s.status === "verified").length,
    "hold", supplement.filter((s) => s.status === "hold").length);
  if (errors.length) {
    console.error(`\n${errors.length} error(s):`);
    for (const e of errors) console.error(" -", e);
    process.exit(1);
  }
  console.log("OK: no validation errors");
}

if (require.main === module) main();
module.exports = { validateCandidates, validateAnecdotes, validDate, isUrl, loadExisting, itemsOf };
