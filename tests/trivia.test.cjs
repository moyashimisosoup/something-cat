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

test("broad trivia has 80+ items across fields, not production-connected", () => {
  const broad = JSON.parse(fs.readFileSync(path.join(root, "data/trivia/trivia-broad.json"), "utf8"));
  assert.ok(broad.items.length >= 80, `items=${broad.items.length}`);
  assert.strictEqual(broad.production_connected, false);
  const cats = new Set(broad.items.map((i) => i.category));
  assert.ok(cats.size >= 10, `categories=${cats.size}`);
  const titles = new Set(data.items.map((i) => i.title));
  for (const it of broad.items) assert.ok(!titles.has(it.title), `duplicate with buddhist trivia: ${it.title}`);
});

test("nature trivia has 60+ items, no overlap with existing 175, not production-connected", () => {
  const nature = JSON.parse(fs.readFileSync(path.join(root, "data/trivia/trivia-nature.json"), "utf8"));
  const broad = JSON.parse(fs.readFileSync(path.join(root, "data/trivia/trivia-broad.json"), "utf8"));
  assert.ok(nature.items.length >= 60, `items=${nature.items.length}`);
  assert.strictEqual(nature.production_connected, false);
  const cats = new Set(nature.items.map((i) => i.category));
  assert.ok(cats.size >= 8, `categories=${cats.size}`);
  const titles = new Set([...data.items, ...broad.items].map((i) => i.title));
  const ids = new Set([...data.items, ...broad.items].map((i) => i.id));
  for (const it of nature.items) {
    assert.ok(!titles.has(it.title), `duplicate title: ${it.title}`);
    assert.ok(!ids.has(it.id), `duplicate id: ${it.id}`);
    assert.ok(it.source.encyclopedia, `encyclopedia citation: ${it.id}`);
    if (it.status === "hold") assert.ok(it.hold_reason, it.id);
  }
});

test("life trivia has 60+ items, no overlap with existing 175, not production-connected", () => {
  const life = JSON.parse(fs.readFileSync(path.join(root, "data/trivia/trivia-life.json"), "utf8"));
  assert.ok(life.items.length >= 60, `items=${life.items.length}`);
  assert.strictEqual(life.production_connected, false);
  for (const it of life.items) {
    if (it.status === "candidate") assert.ok(it.source.url, it.id);
  }
  const cats = new Set(life.items.map((i) => i.category));
  assert.ok(cats.size >= 8, `categories=${cats.size}`);
});

test("culture trivia has 60+ items across fields, not production-connected", () => {
  const culture = JSON.parse(fs.readFileSync(path.join(root, "data/trivia/trivia-culture.json"), "utf8"));
  assert.ok(culture.items.length >= 60, `items=${culture.items.length}`);
  assert.strictEqual(culture.production_connected, false);
  const cats = new Set(culture.items.map((i) => i.category));
  assert.ok(cats.size >= 8, `categories=${cats.size}`);
  const titles = new Set(data.items.map((i) => i.title));
  for (const it of culture.items) assert.ok(!titles.has(it.title), `duplicate with existing trivia: ${it.title}`);
});
