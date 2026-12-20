"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { validate, validateTrivia } = require("../scripts/check-knowledge-links.cjs");
const { build } = require("../scripts/build-knowledge-links.cjs");

const data = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "knowledge-links.json"), "utf8"));

test("knowledge links validate and match rebuild", () => {
  assert.deepEqual(validate(data), []);
  assert.deepEqual(build().edges, data.edges);
  assert.equal(data.production_connected, false);
});

test("initial link counts by type", () => {
  const byType = {};
  for (const e of data.edges) byType[e.type] = (byType[e.type] || 0) + 1;
  assert.equal(byType.authored_by, 100);
  assert.equal(byType.sourced_from, 119);
  assert.ok(byType.uses_technique >= 40);
  assert.equal(byType.related_story, 3);
});

test("no self loops, duplicates, or evidence-free edges", () => {
  const seen = new Set();
  for (const e of data.edges) {
    assert.notEqual(e.from, e.to);
    assert.ok(!seen.has(e.id), e.id);
    seen.add(e.id);
    assert.ok(e.evidence.source_name && e.evidence.locator && e.evidence.checked_on);
    assert.equal(e.reviewStatus, "candidate");
  }
});

test("validator rejects unsourced hand-added edge", () => {
  const bad = JSON.parse(JSON.stringify(data));
  bad.edges.push({ id: "related_poem:waka:p001->waka:p002", from: "waka:p001", to: "waka:p002",
    type: "related_poem", directed: true, note: "根拠なし", evidence: {}, confidence: "high", reviewStatus: "candidate" });
  assert.ok(validate(bad).length > 0);
});

test("initial trivia validate against sourced data", () => {
  const trivia = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "trivia.json"), "utf8"));
  assert.deepEqual(validateTrivia(trivia, data), []);
  assert.equal(trivia.items.length, 6);
  assert.ok(trivia.items.some((t) => t.category === "仏教"));
});
