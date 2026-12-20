const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const read = rel => JSON.parse(fs.readFileSync(path.join(__dirname, "..", rel), "utf8"));

test("philosophers cover 40+ across eras, not production connected", () => {
  const d = read("data/philosophy/philosophers.json");
  assert.ok(d.items.length >= 40);
  assert.equal(d.production_connected, false);
  const eras = new Set(d.items.map(i => i.era));
  for (const era of ["古代ギリシア", "中世", "近世", "19世紀", "20世紀"]) assert.ok(eras.has(era), era);
});

test("every philosopher has paraphrase, anecdote class, encyclopedia source, cat line", () => {
  const d = read("data/philosophy/philosophers.json");
  for (const it of d.items) {
    assert.ok(it.quotes.length >= 1 && it.quotes[0].paraphrase && it.quotes[0].note, it.id);
    assert.ok(["事実", "伝承", "推測"].includes(it.anecdote.fact_class), it.id);
    assert.match(it.source.url, /^https:\/\//, it.id);
    assert.ok(it.cat_line && it.intro, it.id);
    if (it.confidence === "low") assert.equal(it.status, "hold", it.id);
  }
});

test("diogenes anecdote does not duplicate existing diogenes-sun", () => {
  const d = read("data/philosophy/philosophers.json");
  const dio = d.items.find(i => i.id === "diogenes");
  assert.ok(dio.related.includes("anecdote:diogenes-sun"));
  assert.doesNotMatch(dio.anecdote.summary, /日なた/);
});
