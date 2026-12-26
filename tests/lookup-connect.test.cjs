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

test("all 100 waka show a gloss in the panel; splits name the other reading", () => {
  const kid = require("../kid-notes.js");
  assert.equal(WAKA_CHAINS.length, 100);
  for (const c of WAKA_CHAINS) {
    const x = lookupForSpeech(c.lines[0], { kind: "waka_quote", wakaNumber: c.wakaNumber, wakaPart: 0 });
    // Where the cat tells the meaning itself, the panel helps with the old words instead.
    assert.ok(x && (c.lines[2] ? x.note.startsWith(kid.waka(c.wakaNumber)) : x.note.startsWith("歌意：")), String(c.wakaNumber));
  }
  const six = WAKA_CHAINS.find((c) => c.wakaNumber === 6);
  const x = lookupForSpeech(six.lines[0], { kind: "waka_quote", wakaNumber: 6, wakaPart: 0 });
  assert.match(x.note, /とする説もあります。/);
  assert.doesNotMatch(x.voice, /猫の注記/);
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

test("the panel explains; the cat's own lines stay in its bubble", () => {
  const cat = require("../cat.js"), wonders = require("../wonders.js"), daily = require("../daily-topic.js"), trivia = require("../trivia.js"), kid = require("../kid-notes.js");
  const talk = /猫：|猫の感想：|るんだ|んだって|てる[とのを、]/;
  for (const c of cat.WAKA_CHAINS) for (let part = 0; part < c.lines.length; part++) {
    const kind = part === 0 ? "waka_quote" : part === 3 ? "waka_comment" : "waka_detail", info = cat.lookupForSpeech(c.lines[part], { kind, wakaNumber: c.wakaNumber, wakaPart: part });
    assert.doesNotMatch(info.note, talk, c.wakaNumber + "/" + part);
    if (c.lines[3]) assert.ok(!info.note.includes(c.lines[3]), String(c.wakaNumber));
  }
  let seen = 0;
  for (const x of [...daily.KNOWLEDGE_ITEMS, ...wonders.WONDERS, ...wonders.CULTURE, ...wonders.CREATURES]) for (const kind of ["trivia", "trivia_comment"]) {
    const info = cat.lookupForSpeech(x.catLine, { kind, knowledgeId: x.id }); assert.ok(info, x.id); seen++;
    assert.ok(info.note.includes(kid.note(x.id) || x.fact), x.id); assert.ok(!info.note.includes(x.catLine) && !/猫：/.test(info.note), x.id);
  }
  assert.ok(seen > 100 && trivia);
  assert.equal(daily.plainNote("「ふし」に共寝を響かせてるんだともいわれてるんだ。"), "「ふし」に共寝を響かせているとする説もあります。");
  assert.equal(daily.plainNote("人目を避けてるのは詠み手自身だともいわれてるんだ。"), "人目を避けているのは詠み手自身だとする説もあります。");
});
