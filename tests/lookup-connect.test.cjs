"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const Daily = require("../daily-topic.js");
const { lookupForSpeech, WAKA_CHAINS } = require("../cat.js");
const data = require("../lookup-data.js");
const DAY = 86400000;
const serial = (y, m, d) => Date.UTC(y, m - 1, d) / DAY;

test("lookup notes connect all 59 items incl. 月白 colour name with cat note", () => {
  assert.equal(Object.keys(data.notes).length, 59);
  assert.equal(data.notes["月白"].reading, "げっぱく");
  assert.match(data.notes["月白"].catNote, /つきしろ.*ともいわれてるんだ/);
  // every daily word / fish / animal label resolves through daily lookup data
  for (let d = 0; d < 31; d++) {
    const x = Daily.lookup({ kind: "daily_topic", dailyTopicId: "daily-word", dailyForm: "word", day: serial(2026, 12, 1) + d });
    assert.match(x.note, /読み：/);
    assert.ok(x.source && x.reference);
  }
  for (const form of ["fish", "animal"]) {
    for (let i = 0; i < (form === "fish" ? 16 : 12); i++) {
      const x = Daily.lookup({ kind: "daily_topic", dailyTopicId: form + "-" + i, dailyForm: form, day: serial(2026, 12, 20) });
      assert.match(x.note, /読み：/, form + "-" + i);
    }
  }
});

test("all 100 waka show a gloss in the panel; splits get a cat-voice note", () => {
  assert.equal(WAKA_CHAINS.length, 100);
  for (const c of WAKA_CHAINS) {
    const x = lookupForSpeech(c.lines[0], { kind: "waka_quote", wakaNumber: c.wakaNumber, wakaPart: 0 });
    assert.ok(x && x.note.includes("歌意："), String(c.wakaNumber));
  }
  const six = WAKA_CHAINS.find((c) => c.wakaNumber === 6);
  const x = lookupForSpeech(six.lines[0], { kind: "waka_quote", wakaNumber: 6, wakaPart: 0 });
  assert.match(x.note, /猫：.*ともいわれてるんだ/);
  assert.match(x.voice, /猫の注記/);
});

test("candidate pool (123) joins from 2026-12-21; past dates unchanged", () => {
  // 117 + 6 holds resolved 2026-12-21 (see docs/KN_HOLDS_ANECDOTES.md)
  const total = data.candidates.words.length + data.candidates.organisms.length + data.candidates.calendar.length;
  assert.equal(total, 123);
  const past = Daily.variedCandidates(new Date(2026, 11, 20, 12));
  assert.equal(past.filter((q) => String(q.meta.dailyTopicId).startsWith("cand-")).length, 0);
  const future = Daily.variedCandidates(new Date(2026, 11, 25, 12));
  assert.ok(future.some((q) => String(q.meta.dailyTopicId).startsWith("cand-")));
  const seen = new Set();
  for (let d = 0; d < 366; d++) {
    for (const q of Daily.variedCandidates(new Date(2027, 0, 1 + d, 12))) {
      if (String(q.meta.dailyTopicId).startsWith("cand-")) seen.add(q.meta.dailyTopicId);
    }
  }
  assert.equal(seen.size, 123);
  const cand = future.find((q) => q.meta.dailyForm === "word_candidate");
  const x = Daily.lookup(cand.meta);
  assert.ok(x && x.source && x.reference && /読み：/.test(x.note));
  const cal = future.find((q) => String(q.meta.dailyTopicId).startsWith("cand-cal-"));
  assert.ok(Daily.lookup(cal.meta).reference);
});

test("calendar candidates speak births as births, never as elapsed events", () => {
  const q = Daily.variedCandidates(new Date(2027, 0, 23, 12))
    .find((x) => x.meta.dailyTopicId === "cand-cal-hideki-yukawa-birth");
  assert.equal(q.meta.dailyForm, "birthday");
  assert.match(q.text, /湯川秀樹が生まれた日/);
  for (let d = 0; d < 365; d++) {
    for (const x of Daily.variedCandidates(new Date(2027, 0, 1 + d, 12))) {
      if (x.meta.dailyForm === "elapsed") assert.ok(!/-birth$/.test(x.meta.dailyTopicId), x.text);
    }
  }
});

test("panel notes stay short enough for the 290px lookup panel", () => {
  for (const v of Object.values(data.notes)) assert.ok((v.summary + v.example).length <= 110, v.label);
  for (const v of Object.values(data.waka)) assert.ok((v.meaning || "").length <= 60);
});
