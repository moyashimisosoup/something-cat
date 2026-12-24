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
    for (const i of read(p).items) if (i.status !== "candidate") holds.add("knowledge:" + i.id);
  }
  assert.ok(holds.size > 0);
  assert.equal(data.items.length, 503);
  for (const i of data.items) assert.ok(!holds.has(i.id), i.id);
  assert.deepEqual(
    ["trivia", "fish", "philosophy"].map((pool) => data.items.filter((i) => i.pool === pool).length),
    [393, 61, 49]);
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

test("knowledge extra slot is rare: first only after 14 days without, once a day, 7-day spacing", () => {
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
    if (forms[0] === "knowledge") {
      const lastDay = knowledgeDays.at(-1);
      assert.ok(lastDay === undefined || d - lastDay > 14, "first extra too soon: day " + d);
    }
    if (forms.includes("knowledge")) knowledgeDays.push(d);
  }
  assert.ok(knowledgeDays.length >= 3 && knowledgeDays.length <= 9, knowledgeDays.join(","));
  for (let i = 1; i < knowledgeDays.length; i++) {
    assert.ok(knowledgeDays[i] - knowledgeDays[i - 1] >= 8, "spacing " + knowledgeDays.join(","));
  }
});

test("a light visitor with one extra a day still meets knowledge, spaced by 14 days", () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  let now = 0;
  const topic = daily.create({ storage, clock: () => now, random: () => 0 });
  const days = [];
  for (let d = 0; d < 90; d++) {
    now = new Date(2027, 0, 1 + d, 12).getTime();
    topic.next();
    let q = null;
    for (let tap = 0; tap < 5 && !q; tap++) q = topic.extra({ fresh: () => true });
    if (q?.meta.dailyForm === "knowledge") days.push(d);
  }
  assert.ok(days.length >= 4 && days.length <= 7, days.join(","));
  for (let i = 1; i < days.length; i++) assert.ok(days[i] - days[i - 1] > 14, days.join(","));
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

test("fish stories and philosophers really get their turn, not only trivia", () => {
  const pool = new Map(data.items.map((i) => [i.id, i.pool]));
  const counts = { trivia: 0, fish: 0, philosophy: 0 };
  for (let d = 0; d < 365; d++) {
    const at = new Date(2027, 0, 1 + d, 12).getTime();
    const first = daily.variedCandidates(at).find((q) => q.meta.dailyForm === "knowledge");
    counts[pool.get(first.meta.dailyTopicId)]++;
  }
  assert.ok(counts.trivia > counts.fish && counts.trivia > counts.philosophy, JSON.stringify(counts));
  assert.ok(counts.fish >= 50 && counts.philosophy >= 50, JSON.stringify(counts));
});

test("knowledge keeps one voice and never shows editorial memos", () => {
  for (const i of data.items) {
    assert.doesNotMatch(i.catLine, /ぼく|僕|俺/, i.id);
    assert.doesNotMatch(i.fact, /別資料で裏付け|旧説明|既存逸話|原語を併記|もあるともいわれてるんだ/, i.id);
    assert.ok((i.topic || i.title).length <= 16, i.id + " spoken topic: " + (i.topic || i.title));
  }
});

test("duplicated content is kept in data but not displayed", () => {
  const shown = new Set(data.items.map((i) => i.id));
  const skipped = ["data/trivia/trivia.json", "data/trivia/trivia-culture.json"]
    .flatMap((p) => read(p).items).filter((i) => i.display_skip);
  assert.equal(skipped.length, 8);
  for (const i of skipped) assert.ok(!shown.has("knowledge:" + i.id), i.id);
});

test("a technique is described as part of the poem, not as a connected thing", () => {
  const node = Object.keys(data.related).find((k) => k.startsWith("waka:") && data.related[k].type === "uses_technique");
  assert.match(daily.relatedLine(node).line, /^猫：ここ、「.+」なんだって。$/);
});
