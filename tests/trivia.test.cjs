"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const root = path.join(__dirname, "..");
const data = JSON.parse(fs.readFileSync(path.join(root, "data/trivia/trivia.json"), "utf8"));

test("trivia collection has 60+ items, not production-connected", () => {
  assert.ok(data.items.length >= 60, `items=${data.items.length}`);
  assert.strictEqual(data.production_connected, false);
});

test("every candidate has a cited source and separated cat line", () => {
  for (const it of data.items) {
    assert.ok(it.fact.length <= 160 && it.cat_line.length <= 60, it.id);
    assert.ok(!it.fact.includes(it.cat_line), it.id);
    if (it.status === "candidate") assert.ok(it.source.url || it.source.encyclopedia || it.source.name, it.id);
    if (it.status === "hold") assert.ok(it.hold_reason, it.id);
  }
});

test("checker passes", () => {
  const out = execFileSync("node", [path.join(root, "scripts/check-trivia.cjs")], { encoding: "utf8" });
  assert.match(out, /OK: no validation errors/);
});
