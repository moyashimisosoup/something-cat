"use strict";
// Measures extra-slot dispersion with the knowledge category enabled.
// Simulates a persistent visitor through daily-topic.create() for a year:
// primary topic each day, then extra slots under (a) always-draw and
// (b) seeded-random conditions. Reports category shares so the knowledge
// slot can be checked not to worsen the M38 dispersion (word share).
const daily = require("../daily-topic.js");

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
function simulate(year, random) {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  let now = 0;
  const topic = daily.create({ storage, clock: () => now, random });
  const counts = {}; let extras = 0, knowledgeDays = 0, primary = 0;
  for (let d = 0; d < 365; d++) {
    now = new Date(year, 0, 1 + d, 12).getTime();
    if (topic.next()) primary++;
    let todayKnowledge = false;
    for (let tap = 0; tap < 40; tap++) {
      const q = topic.extra({ fresh: () => true });
      if (!q) continue;
      extras++;
      const form = q.meta.dailyForm;
      const group = form === "knowledge" ? "knowledge"
        : ["fish", "animal"].includes(form) ? "living" : form;
      counts[group] = (counts[group] || 0) + 1;
      if (form === "knowledge") todayKnowledge = true;
    }
    if (todayKnowledge) knowledgeDays++;
  }
  const share = (k) => extras ? +((counts[k] || 0) / extras).toFixed(3) : 0;
  return { year, primary, extras, knowledgeDays,
    counts, wordShare: share("word"), knowledgeShare: share("knowledge") };
}
for (const [label, random] of [["always-draw", () => 0], ["seeded", seeded(20261221)]]) {
  console.log(label, JSON.stringify(simulate(2027, random)));
}
