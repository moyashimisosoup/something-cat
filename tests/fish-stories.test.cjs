"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { validate } = require("../scripts/check-fish-stories.cjs");
const data = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "fish-stories.json"), "utf8"));

test("fish stories data is valid and not production-connected", () => {
  assert.deepEqual(validate(data), []);
  assert.equal(data.production_connected, false);
});

test("fish stories cover all three categories with at least 40 candidates", () => {
  const cats = new Set(data.items.map((i) => i.category));
  assert.deepEqual([...cats].sort(), ["季節・生態・猫", "漢字・ことわざ・名前", "古典・昔話"].sort());
  assert.ok(data.items.filter((i) => i.status === "candidate").length >= 40);
});

test("every fish story separates fact from cat voice and cites a source", () => {
  for (const it of data.items) {
    assert.ok(it.fact && it.cat_line && it.fact !== it.cat_line, it.id);
    assert.ok(it.source.name && it.source.url && it.source.locator, it.id);
  }
});
