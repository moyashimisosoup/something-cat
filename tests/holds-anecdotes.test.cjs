"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { validate } = require("../scripts/check-holds-anecdotes.cjs");
const ROOT = path.join(__dirname, "..");
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));

test("link proposals and related-story edges validate offline", () => {
  const { errors, proposals, edges } = validate();
  assert.deepEqual(errors, []);
  assert.equal(proposals, 55);
  assert.equal(edges, 40);
});

test("candidate holds reduced to four calendar items with reasons", () => {
  const holds = ["words", "organisms", "calendar"]
    .flatMap((n) => readJson(`data/candidates/${n}.json`).items)
    .filter((i) => i.status === "hold");
  assert.deepEqual(holds.map((i) => i.id).sort(), [
    "cand-cal-beethoven-baptism",
    "cand-cal-dna-double-helix-paper",
    "cand-cal-fumiko-hayashi-birth",
    "cand-cal-murasaki-shikibu-birth",
  ]);
  for (const h of holds) assert.ok(h.hold_reason && h.next_check, h.id);
});

test("akinrin reading corrected to shu-rin", () => {
  const item = readJson("data/candidates/words.json").items.find((i) => i.id === "cand-word-akinrin");
  assert.equal(item.status, "candidate");
  assert.equal(item.reading, "しゅうりん");
});
