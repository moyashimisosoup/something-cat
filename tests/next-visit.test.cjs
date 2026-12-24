"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const V = require("../next-visit.js");
const Daily = require("../daily-topic.js");
const at = (h, m = 0, d = 24) => new Date(2026, 11, d, h, m).getTime();

test("every offered time is still ahead, at any hour", () => {
  for (let h = 0; h < 24; h++) for (const m of [0, 59]) {
    const now = at(h, m);
    for (const o of V.offers(now)) {
      assert.ok(o.from > now && o.until > o.from, h + ":" + m);
      for (const t of o.texts) assert.ok(t.length <= 30);
      if (o.when === "minutes") assert.ok(o.texts.every((t) => t.startsWith((o.from - now) / 60000 + "分")));
    }
  }
  assert.deepEqual(V.offers(at(2)), []);
  assert.ok(V.offers(at(9)).some((o) => o.when === "afternoon"));
  assert.ok(!V.offers(at(13)).some((o) => o.when === "afternoon"));
});

test("a promise is rare, waits for some talk, and is limited per page and day", () => {
  let now = at(9); const events = [];
  const page = () => V.create({ events, clock: () => now, random: () => 0 });
  let p = page();
  for (let i = 0; i < V.MIN_SPOKEN; i++) assert.equal(p.offer(), null);
  assert.equal(p.offer({ burst: true }), null); assert.equal(p.offer({ mood: "quiet" }), null);
  const q = p.offer(); assert.equal(q.meta.kind, "next_visit"); events.push({ at: now, ...q });
  for (let i = 0; i < 30; i++) assert.equal(p.offer(), null);
  now = at(18); p = page(); assert.equal(p.touch(), null, "too late is not mentioned");
  for (let i = 0; i < V.MIN_SPOKEN; i++) p.offer();
  events.push({ at: now, ...p.offer() });
  now = at(19); p = page(); for (let i = 0; i < 20; i++) assert.equal(p.offer(), null, "third of the day");
});

test("coming back is answered once, coming early gets the remaining time", () => {
  let now = at(10);
  const events = [{ at: now, text: "10分後に、また来てね。", meta: { kind: "next_visit", when: "minutes", from: now + 600000, until: now + 4200000 } }];
  let p = V.create({ events, clock: () => now, random: () => 0 });
  now += 20000; assert.equal(p.touch(), null, "still here, not a return");
  now += 220000; p = V.create({ events, clock: () => now, random: () => 0 });
  const early = p.touch(); assert.equal(early.text, "まだだよ。あと6分くらい。"); events.push({ at: now, ...early });
  now += 90000; assert.equal(p.touch(), null, "says so only once");
  now = at(10, 11); const kept = p.touch(); assert.equal(kept.meta.kind, "next_visit_kept"); events.push({ at: now, ...kept });
  assert.equal(p.touch(), null);
  assert.equal(V.create({ events, clock: () => now }).touch(), null, "not repeated after reload");
});

test("a kept promise really brings another topic of the day, within the daily limit", () => {
  let now = at(10); const d = Daily.create({ clock: () => now, random: () => 0.99 });
  d.next(); assert.equal(d.extra(), null);
  let n = 0; while (d.extra({ promised: true })) n++;
  assert.equal(n, Daily.EXTRA_LIMIT);
});
