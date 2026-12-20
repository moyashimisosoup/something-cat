"use strict";
// M39 candidate-data tests (offline). Run: node --test tests/candidates.test.cjs
// Not wired into the Pages CI yet; integration is a separate decision.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  validateCandidates,
  validateAnecdotes,
  validDate,
  loadExisting,
  itemsOf,
} = require("../scripts/check-candidates.cjs");
const { build } = require("../scripts/build-anecdote-inventory.cjs");

const ROOT = path.join(__dirname, "..");
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
const existing = loadExisting();

test("candidate data passes offline validation", () => {
  const errors = validateCandidates(
    {
      words: itemsOf("data/candidates/words.json"),
      organisms: itemsOf("data/candidates/organisms.json"),
      calendar: itemsOf("data/candidates/calendar.json"),
    },
    existing
  );
  assert.deepEqual(errors, []);
});

test("anecdote inventory covers all 121 anecdotes without drift", () => {
  const errors = validateAnecdotes(
    readJson("data/anecdotes/inventory.json"),
    readJson("data/anecdotes/supplement.json"),
    existing.anecdotes
  );
  assert.deepEqual(errors, []);
  assert.equal(existing.anecdotes.length, 121);
});

test("inventory rebuild is deterministic and matches the saved file", () => {
  assert.deepEqual(build(), readJson("data/anecdotes/inventory.json"));
});

test("collection-level links are flagged, not presented as specific", () => {
  const inv = readJson("data/anecdotes/inventory.json");
  const gutenberg = inv.filter((r) => r.current_url === "https://www.gutenberg.org/ebooks/28");
  assert.ok(gutenberg.length > 0);
  assert.ok(gutenberg.every((r) => r.url_scope === "collection" && r.url_scope_note));
  const uji = inv.filter((r) => r.current_url === "https://www.koten.net/uji/");
  assert.ok(uji.every((r) => r.url_scope === "collection"));
});

test("validator rejects duplicates, existing vocab, and bad dates", () => {
  const base = {
    category: "季節語", reading: "てすと", summary: "検査用の独自要約です。",
    source_name: "x", source_url: "https://example.org/", source_locator: "p.1",
    checked_at: "2026-12-20", rights: "要約のみ", confidence: "high", status: "candidate",
  };
  const dup = validateCandidates(
    { words: [{ ...base, id: "cand-word-a", term: "候補語甲" }, { ...base, id: "cand-word-a", term: "候補語乙" }], organisms: [], calendar: [] },
    existing
  );
  assert.ok(dup.some((e) => e.includes("duplicate id")));
  const existingWord = [...existing.vocab][0];
  const clash = validateCandidates(
    { words: [{ ...base, id: "cand-word-b", term: existingWord }], organisms: [], calendar: [] },
    existing
  );
  assert.ok(clash.some((e) => e.includes("already in existing vocabulary")));
  assert.equal(validDate(2024, 2, 29), true);
  assert.equal(validDate(2023, 2, 29), false);
  assert.equal(validDate(2026, 13, 1), false);
  const badDate = validateCandidates(
    {
      words: [], organisms: [],
      calendar: [{ ...base, id: "cand-cal-a", label: "検査日", year: 2023, month: 2, day: 29, date_kind: "event", date_basis: "出来事の日" }],
    },
    existing
  );
  assert.ok(badDate.some((e) => e.includes("invalid date")));
});

test("hold items must carry a reason and a next check", () => {
  const errors = validateCandidates(
    {
      words: [{
        id: "cand-word-hold", category: "生活語", term: "保留語", reading: "ほりゅうご",
        summary: "保留の検査用要約です。", checked_at: "2026-12-20", rights: "要約のみ",
        confidence: "low", status: "hold",
      }],
      organisms: [], calendar: [],
    },
    existing
  );
  assert.ok(errors.some((e) => e.includes("hold without hold_reason")));
  assert.ok(errors.some((e) => e.includes("hold without next_check")));
});
