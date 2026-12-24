"use strict";
// Offline validator for data/fish-stories.json (fish stories collection).
// Checks shape, duplicate ids, source presence, display length, and that
// related lookup fish ids actually exist. No network access.
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.join(__dirname, "..");
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
const CATEGORIES = new Set(["古典・昔話", "漢字・ことわざ・名前", "季節・生態・猫"]);
const CONFIDENCE = new Set(["high", "medium", "low"]);
const STATUS = new Set(["candidate", "hold", "closed"]);

function validate(data) {
  const errors = [];
  if (!data || !Array.isArray(data.items)) return ["shape: items array required"];
  if (data.production_connected !== false) errors.push("production_connected must stay false until display design is approved");
  const lookupIds = new Set(readJson("data/lookup-notes.json").items.map((i) => i.id));
  const ids = new Set();
  for (const it of data.items) {
    if (!it.id || !/^[a-z0-9-]+$/.test(it.id)) errors.push(`id invalid: ${it.id}`);
    if (ids.has(it.id)) errors.push(`duplicate id: ${it.id}`);
    ids.add(it.id);
    if (!it.title) errors.push(`${it.id} title missing`);
    if (!it.fish) errors.push(`${it.id} fish missing`);
    if (!CATEGORIES.has(it.category)) errors.push(`${it.id} category invalid: ${it.category}`);
    if (!it.fact || it.fact.length > 160) errors.push(`${it.id} fact missing/too long (${(it.fact || "").length})`);
    if (!it.cat_line || it.cat_line.length > 60) errors.push(`${it.id} cat_line missing/too long`);
    const s = it.source || {};
    if (!s.name || !s.locator) errors.push(`${it.id} source name/locator missing`);
    if (!s.url) errors.push(`${it.id} source url missing`);
    else { try { new URL(s.url); } catch { errors.push(`${it.id} source url invalid`); } }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(it.checked_on || "")) errors.push(`${it.id} checked_on invalid`);
    if (!CONFIDENCE.has(it.confidence)) errors.push(`${it.id} confidence invalid`);
    if (!STATUS.has(it.status)) errors.push(`${it.id} status invalid`);
    if (it.status === "hold" && !it.hold_reason) errors.push(`${it.id} hold without hold_reason`);
    if (it.status === "closed" && !it.closed_reason) errors.push(`${it.id} closed without closed_reason`);
    const enc = it.encyclopedia || {};
    if (!enc.work || !enc.entry || !["pending_jks_check", "confirmed_via_kotobank", "confirmed_jks"].includes(enc.status)) {
      errors.push(`${it.id} encyclopedia check entry missing/invalid`);
    }
    for (const r of it.related || []) {
      if (typeof r === "string" && r.startsWith("lookup:") && !lookupIds.has(r.slice(7))) {
        errors.push(`${it.id} related lookup id not found: ${r}`);
      }
    }
  }
  return errors;
}

if (require.main === module) {
  const data = readJson("data/fish-stories.json");
  const errors = validate(data);
  const by = {};
  for (const it of data.items) by[it.category] = (by[it.category] || 0) + 1;
  console.log("fish stories", data.items.length, by,
    "candidate", data.items.filter((i) => i.status === "candidate").length,
    "hold", data.items.filter((i) => i.status === "hold").length);
  if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
  console.log("OK: no validation errors");
}
module.exports = { validate };
