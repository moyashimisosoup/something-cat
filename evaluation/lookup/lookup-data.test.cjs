"use strict";
// M39 offline tests for lookup notes / waka gloss drafts (no network).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..", "..");
const { validate } = require(path.join(root, "scripts/validate-lookup-data.cjs"));
const { build } = require(path.join(root, "scripts/build-lookup-inventory.cjs"));
const load = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));

const inventory = load("data/lookup-inventory.json");
const notes = load("data/lookup-notes.json");
const drafts = load("evaluation/lookup/waka-gloss-drafts.json");
const fixture = load("evaluation/lookup/fixtures/koten-poems-reduced.json");
const stageScript = fs.readFileSync(path.join(root, "scripts/stage-site.sh"), "utf8");

test("M39 inventory matches production sources (59 items, 28/72 waka)", () => {
  const fresh = build();
  assert.deepEqual(fresh.counts, inventory.counts);
  assert.deepEqual(fresh.items.map((i) => i.id), inventory.items.map((i) => i.id));
  assert.equal(inventory.counts.total59, 59);
  assert.equal(inventory.counts.waka_missing_gloss, 72);
});

test("M39 lookup data passes offline validation", () => {
  assert.deepEqual(validate({ inventory, notes, drafts, fixture, stageScript }), []);
});

test("M39 validator rejects unapproved production connection and bad numbers", () => {
  const badNotes = JSON.parse(JSON.stringify(notes));
  badNotes.items[0].status = "candidate";
  assert.ok(validate({ inventory, notes: badNotes, drafts, fixture, stageScript }).length > 0);
  const badDrafts = JSON.parse(JSON.stringify(drafts));
  badDrafts.items[0].number = 1; // already has a gloss
  assert.ok(validate({ inventory, notes, drafts: badDrafts, fixture, stageScript }).length > 0);
  const dup = JSON.parse(JSON.stringify(notes));
  dup.items.push(dup.items[0]);
  assert.ok(validate({ inventory, notes: dup, drafts, fixture, stageScript }).length > 0);
});

test("owner-approved lookup data is production-connected and staged", () => {
  assert.ok(drafts.items.every((d) => d.status === "approved" && d.reviewStatus === "approved"));
  assert.ok(notes.items.every((d) => d.status === "approved"));
  assert.equal(drafts.production_connected, true);
  assert.equal(notes.production_connected, true);
  assert.ok(/lookup-data\.js/.test(stageScript));
  assert.ok(/lookup-notes\.json/.test(stageScript));
});

test("M39 existing 28 waka review record is complete", () => {
  const review = load("evaluation/lookup/waka-existing-review.json");
  assert.equal(review.items.length, 28);
  assert.ok(review.items.every((r) => r.existing_gloss && r.review));
});
