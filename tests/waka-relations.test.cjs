const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const read = rel => JSON.parse(fs.readFileSync(path.join(__dirname, "..", rel), "utf8"));

test("waka sources cover all 100 poems with anthology counts", () => {
  const d = read("data/waka-sources.json");
  assert.equal(d.items.length, 100);
  assert.deepEqual(d.items.map(i => i.cardNo), Array.from({ length: 100 }, (_, i) => i + 1));
  const counts = {};
  for (const i of d.items) counts[i.anthology] = (counts[i.anthology] || 0) + 1;
  assert.deepEqual(counts, d.anthology_counts);
  assert.equal(d.production_connected, false);
});

test("poem 55 records dual-source variant", () => {
  const d = read("data/waka-sources.json");
  const p55 = d.items[54];
  assert.equal(p55.anthology, "拾遺和歌集");
  assert.match(p55.variant_note, /千載集/);
});

test("author and technique links reference real poems and carry cat notes", () => {
  for (const rel of ["data/waka-author-links.json", "data/waka-technique-links.json"]) {
    const d = read(rel);
    assert.ok(d.items.length >= 35, rel);
    for (const it of d.items) {
      assert.notEqual(it.from.cardNo, it.to.cardNo);
      assert.match(it.cat_note, /つながってるんだ/);
    }
  }
});

test("reviewed author links: Rokujo family and readable notes", () => {
  const items = read("data/waka-author-links.json").items;
  const pair = (a, b) => items.filter((i) => [i.from.cardNo, i.to.cardNo].sort((x, y) => x - y).join() === [a, b].join());
  assert.deepEqual(pair(79, 84).map((i) => i.type), ["parent-child"]);
  assert.equal(pair(75, 79).length + pair(75, 84).length, 0);
  for (const i of items) {
    assert.ok(i.cat_note.includes(i.to.author) && !i.cat_note.includes(i.from.author), i.id);
    assert.ok(i.cat_note_reverse.includes(i.from.author), i.id);
  }
});
