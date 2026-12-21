"use strict";
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const errors = [];
const files = ["data/trivia/trivia.json", "data/trivia/trivia-broad.json", "data/trivia/trivia-nature.json", "data/trivia/trivia-life.json", "data/trivia/trivia-culture.json"];
const data = { production_connected: false, items: [] };
for (const f of files) {
  const d = JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
  if (d.production_connected !== false) errors.push(`${f}: production_connected must be false`);
  data.items.push(...(d.items || []));
}
const ids = new Set();
const titles = new Set();

for (const it of data.items || []) {
  const at = it.id || "(no id)";
  if (!/^trivia-[a-z0-9-]+$/.test(it.id || "")) errors.push(`${at}: id format`);
  if (ids.has(it.id)) errors.push(`${at}: duplicate id`);
  ids.add(it.id);
  if (titles.has(it.title)) errors.push(`${at}: duplicate title ${it.title}`);
  titles.add(it.title);
  for (const k of ["category", "title", "reading", "fact", "cat_line", "checked_on", "confidence", "status"])
    if (!it[k]) errors.push(`${at}: missing ${k}`);
  if ((it.fact || "").length > 160) errors.push(`${at}: fact too long ${(it.fact || "").length}`);
  if ((it.cat_line || "").length > 60) errors.push(`${at}: cat_line too long ${(it.cat_line || "").length}`);
  if (it.fact && it.cat_line && it.fact.includes(it.cat_line)) errors.push(`${at}: cat_line mixed into fact`);
  if (!["high", "medium", "low"].includes(it.confidence)) errors.push(`${at}: confidence`);
  if (!["candidate", "hold"].includes(it.status)) errors.push(`${at}: status`);
  if (it.status === "hold" && !it.hold_reason) errors.push(`${at}: hold needs hold_reason`);
  const s = it.source || {};
  if (!s.name || !s.locator) errors.push(`${at}: source name/locator required`);
  if (s.url && !/^https?:\/\//.test(s.url)) errors.push(`${at}: source url format`);
  if (it.status === "candidate" && !s.url && !s.encyclopedia && !/国立国会図書館|レファレンス協同/.test(s.name||"")) errors.push(`${at}: candidate needs source url or encyclopedia citation`);
  if (!Array.isArray(it.related)) errors.push(`${at}: related must be array`);
}
const counts = {};
for (const it of data.items || []) counts[it.category] = (counts[it.category] || 0) + 1;
console.log("trivia", (data.items || []).length, counts);
console.log("status", (data.items || []).reduce((a, i) => ((a[i.status] = (a[i.status] || 0) + 1), a), {}));
if (errors.length) { console.error(errors.length + " error(s):\n - " + errors.join("\n - ")); process.exit(1); }
console.log("OK: no validation errors");
