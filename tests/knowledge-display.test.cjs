"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const daily = require("../daily-topic.js");
const data = require("../knowledge-data.js");

const root = path.join(__dirname, "..");
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));

test("knowledge data contains candidate items only, never hold", () => {
  const holds = new Set();
  for (const p of ["data/trivia/trivia.json", "data/trivia/trivia-broad.json",
                   "data/fish-stories.json", "data/philosophy/philosophers.json"]) {
    for (const i of read(p).items) if (i.status === "hold") holds.add("knowledge:" + i.id);
  }
  assert.ok(holds.size > 0);
  assert.equal(data.items.length, 510);
  for (const i of data.items) assert.ok(!holds.has(i.id), i.id);
  assert.deepEqual(
    ["trivia", "fish", "philosophy"].map((pool) => data.items.filter((i) => i.pool === pool).length),
    [401, 61, 48]);
});

test("knowledge lookup separates fact, cat line, related edge and source", () => {
  const item = data.items.find((i) => data.related[i.id]);
  const info = daily.lookup({ kind: "daily_topic", dailyForm: "knowledge", dailyTopicId: item.id });
  assert.equal(info.label, item.title);
  assert.ok(info.note.includes(item.fact));
  assert.ok(info.note.includes("猫：" + item.catLine));
  assert.match(info.note, /ともつながってるんだ/);
  assert.match(info.search, /^https:\/\/www\.google\.com\/search\?q=/);
  // Exactly one related line.
  assert.equal(info.note.split("ともつながってるんだ").length - 1, 1);
});

test("related line is one edge with evidence kept in the source field", () => {
  const r = daily.relatedLine("anecdote:zhuangzi-fish");
  assert.ok(r && r.line.includes("胡蝶の夢"));
  assert.ok(r.evidence.includes("荘子"));
  assert.equal(daily.relatedLine("waka:p999"), null);
});

test("knowledge extra slot is rare: not first, once a day, 7-day spacing", () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  let now = 0;
  const topic = daily.create({ storage, clock: () => now, random: () => 0 });
  const knowledgeDays = [];
  for (let d = 0; d < 60; d++) {
    now = new Date(2027, 0, 1 + d, 12).getTime();
    topic.next();
    const forms = [];
    for (let tap = 0; tap < 40; tap++) {
      const q = topic.extra({ fresh: () => true });
      if (q) forms.push(q.meta.dailyForm);
    }
    assert.ok(forms.filter((f) => f === "knowledge").length <= 1);
    if (forms[0] === "knowledge") assert.fail("knowledge must not be the first extra");
    if (forms.includes("knowledge")) knowledgeDays.push(d);
  }
  assert.ok(knowledgeDays.length >= 3 && knowledgeDays.length <= 9, knowledgeDays.join(","));
  for (let i = 1; i < knowledgeDays.length; i++) {
    assert.ok(knowledgeDays[i] - knowledgeDays[i - 1] >= 8, "spacing " + knowledgeDays.join(","));
  }
});

test("knowledge ids validate in stored extra history without new keys", () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  let now = new Date(2027, 0, 1, 12).getTime();
  const topic = daily.create({ storage, clock: () => now, random: () => 0 });
  topic.next();
  for (let tap = 0; tap < 40; tap++) topic.extra({ fresh: () => true });
  assert.deepEqual([...store.keys()].sort(),
    ["something-cat.daily-extra.v1", "something-cat.daily-topic.v1"]);
});
