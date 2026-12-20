const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = rel => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
const errors = [];
const data = read("data/philosophy/philosophers.json");
if (data.production_connected !== false) errors.push("production_connected must be false until display connection");
const items = data.items || [];
if (items.length < 40) errors.push(`philosophers ${items.length} < 40`);
const ids = new Set();
const anecdoteIds = new Set(read("data/anecdotes/inventory.json").map(i => "anecdote:" + i.id));
for (const it of items) {
  if (!it.id || ids.has(it.id)) errors.push(`duplicate/missing id ${it.id}`);
  ids.add(it.id);
  for (const k of ["name", "reading", "era", "intro", "cat_line", "checked_on"]) {
    if (!it[k]) errors.push(`${it.id} missing ${k}`);
  }
  if (!Array.isArray(it.quotes) || it.quotes.length < 1 || it.quotes.length > 4) errors.push(`${it.id} quotes must be 1-4`);
  for (const q of it.quotes || []) {
    if (!q.paraphrase || !q.original_term || !q.note) errors.push(`${it.id} quote fields`);
    if (q.paraphrase.length > 90) errors.push(`${it.id} paraphrase too long`);
  }
  if (!it.anecdote?.summary || !["事実", "伝承", "推測"].includes(it.anecdote.fact_class)) errors.push(`${it.id} anecdote`);
  if (!it.source?.name || !/^https:\/\//.test(it.source.url || "") || !it.source.locator) errors.push(`${it.id} source`);
  if (!["high", "medium", "low"].includes(it.confidence)) errors.push(`${it.id} confidence`);
  if (!["candidate", "hold"].includes(it.status)) errors.push(`${it.id} status`);
  if (it.confidence === "low" && it.status !== "hold") errors.push(`${it.id} low confidence must be hold`);
  if (it.intro.length > 90 || it.cat_line.length > 60) errors.push(`${it.id} display length`);
}
for (const it of items) {
  for (const rel of it.related || []) {
    if (rel === it.id) errors.push(`${it.id} self related`);
    if (!ids.has(rel) && !anecdoteIds.has(rel)) errors.push(`${it.id} related missing ${rel}`);
  }
}
const byEra = {}, byStatus = {};
for (const it of items) { byEra[it.era] = (byEra[it.era] || 0) + 1; byStatus[it.status] = (byStatus[it.status] || 0) + 1; }
console.log("philosophers", items.length, byEra, byStatus);
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("OK: no validation errors");
