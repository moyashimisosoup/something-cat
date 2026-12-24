// Offline validator for waka relation data.
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = rel => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
const errors = [];
const poems = [];
for (const p of ["evaluation/lookup/waka-existing-review.json", "evaluation/lookup/waka-gloss-drafts.json"]) poems.push(...read(p).items);
const byCard = new Map(poems.map(p => [p.cardNo, p]));

const sources = read("data/waka-sources.json");
if (sources.production_connected !== false) errors.push("sources must stay unconnected");
if (sources.items.length !== 100) errors.push(`sources items ${sources.items.length} != 100`);
const counts = {};
for (const [i, it] of sources.items.entries()) {
  if (it.cardNo !== i + 1) errors.push(`sources order at ${i}: ${it.cardNo}`);
  if (it.poemId !== byCard.get(it.cardNo)?.poemId) errors.push(`poemId mismatch card ${it.cardNo}`);
  if (!it.anthology || !it.division || !Number.isInteger(it.anthology_poem_number)) errors.push(`source fields card ${it.cardNo}`);
  if (!/^https:\/\//.test(it.source?.url || "")) errors.push(`source url card ${it.cardNo}`);
  if (!["summary", "unknown"].includes(it.kotobagaki?.status)) errors.push(`kotobagaki status card ${it.cardNo}`);
  if (it.kotobagaki.status === "summary" && !it.kotobagaki.summary) errors.push(`kotobagaki summary card ${it.cardNo}`);
  counts[it.anthology] = (counts[it.anthology] || 0) + 1;
}
for (const [name, n] of Object.entries(sources.anthology_counts)) {
  if (counts[name] !== n) errors.push(`anthology count ${name}: ${counts[name]} != ${n}`);
}

for (const rel of ["data/waka-author-links.json", "data/waka-technique-links.json"]) {
  const data = read(rel);
  // Author links are shown in the waka panel (owner decision 2026-12-24); technique links are not.
  const shown = rel.includes("author");
  if (data.production_connected !== shown) errors.push(`${rel} production_connected must be ${shown}`);
  if (shown && data.items.some(i => i.reviewStatus !== "reviewed")) errors.push(`${rel} shown links must be reviewed`);
  const seen = new Set();
  for (const it of data.items) {
    if (seen.has(it.id)) errors.push(`${rel} duplicate id ${it.id}`);
    seen.add(it.id);
    for (const end of [it.from, it.to]) {
      if (!byCard.has(end.cardNo)) errors.push(`${rel} ${it.id} unknown card ${end.cardNo}`);
      else if (end.poemId !== byCard.get(end.cardNo).poemId) errors.push(`${rel} ${it.id} poemId mismatch`);
    }
    if (it.from.cardNo === it.to.cardNo) errors.push(`${rel} ${it.id} self loop`);
    if (!it.summary || !it.cat_note?.includes("つながってるんだ")) errors.push(`${rel} ${it.id} summary/cat_note`);
    if (!["high", "medium", "low"].includes(it.confidence)) errors.push(`${rel} ${it.id} confidence`);
  }
  console.log(rel, data.items.length);
}
console.log("waka-sources", sources.items.length, counts);
console.log("kotobagaki summary", sources.items.filter(i => i.kotobagaki.status === "summary").length);
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("OK: no validation errors");
