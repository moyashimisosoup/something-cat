"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const INV = require("../invitation.js");
const POSE = require("../pose.js");
const { createSpeechGate, createContactPulse, createTouchTracker, createSpeaker, CAT_CALLS } = require("../cat.js");

function fixture({ ever = false, today = false, allowed = () => true, random = () => 0 } = {}) {
  let now = 0; const timers = [], said = [], played = [];
  const inv = INV.create({ play: (c) => played.push(c), say: (t) => { said.push(t); }, visitor: () => ({ ever, today }), allowed,
    clock: () => now, random, schedule: (fn, ms) => { const t = { fn, at: now + ms }; timers.push(t); return t; },
    unschedule: (t) => { t.fn = () => {}; } });
  const go = (ms) => { now += ms; for (const t of timers.splice(0)) (t.at <= now ? t.fn() : timers.push(t)); };
  return { inv, said, played, go };
}

test("a first visitor sees a movement, then at most two lines, and then silence", () => {
  const f = fixture(); f.inv.start();
  f.go(1500); assert.deepEqual([f.played.length, f.said.length], [1, 0]);
  f.go(3000); assert.equal(f.said.length, 1);
  f.go(60000); assert.equal(f.said.length, 2); assert.notEqual(f.said[0], f.said[1]);
  f.go(600000); assert.equal(f.said.length, 2);
});

test("someone who already touched the cat today is not spoken to", () => {
  const f = fixture({ ever: true, today: true }); f.inv.start(); f.go(600000);
  assert.equal(f.said.length, 0); assert.equal(f.played.length, 1);
});

test("the first touch ends the invitation and is answered once, by place", () => {
  const f = fixture(); f.inv.start(); f.go(1500); f.go(3000);
  const line = INV.LINES.find((x) => x.text === f.said[0]);
  const reply = f.inv.touch("ear");
  assert.ok(line.hit.includes(reply.text)); assert.equal(reply.to, line.text);
  assert.equal(f.inv.touch("ear"), null); f.go(600000); assert.equal(f.said.length, 1);
  const itchy = INV.LINES.find((x) => x.id === "ear");
  assert.ok(itchy.hit.includes(INV.answer(itchy, "ear"))); assert.ok(itchy.miss.includes(INV.answer(itchy, "paw")));
  assert.ok(itchy.hit.includes(INV.answer(itchy, null)), "keyboard contact has no position");
});

test("an early touch, an old line or a blocked moment gives no answer", () => {
  const early = fixture(); early.inv.start(); early.go(1000);
  assert.equal(early.inv.touch(), null); early.go(60000); assert.equal(early.said.length + early.played.length, 0);
  const old = fixture(); old.inv.start(); old.go(1500); old.go(3000); old.go(60000); old.go(25001);
  assert.equal(old.inv.touch(), null);
  const blocked = fixture({ allowed: () => false }); blocked.inv.start(); blocked.go(60000);
  assert.equal(blocked.said.length + blocked.played.length, 0);
});

test("invitation lines stay short and never explain the operation", () => {
  for (const x of INV.LINES) {
    for (const t of [x.text, ...x.hit, ...(x.miss || [])]) {
      assert.ok(t.length <= 20, t); assert.doesNotMatch(t, /タップ|クリック|押して|触ってください|ボタン|ぼく/, t);
    }
    assert.equal(!!x.region, !!x.miss, x.id);
  }
});

test("continuous contact moves by region, leans away and never repeats a clip in a row", () => {
  assert.equal(POSE.chooseContactClip({ region: "paw", x: 0.2, count: 3, burst: true }, () => 0), "lean-right");
  assert.equal(POSE.chooseContactClip({ region: "paw", x: 0.7, count: 3, burst: true }, () => 0), "lean-left");
  let seed = 7; const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (const region of ["ear", "face", "belly", "paw", "tail", "body", null]) {
    let last = null, moved = 0;
    for (let i = 1; i <= 200; i++) {
      const clip = POSE.chooseContactClip({ region, x: 0.3, count: i, burst: true, last }, random);
      if (clip) { assert.notEqual(clip, last); last = clip; moved++; }
    }
    assert.ok(moved > 150, region + " " + moved);
  }
});

test("a readable short cat reply can be followed at once, longer speech is never cut", () => {
  let now = 0; const g = createSpeechGate({ clock: () => now, random: () => 0.1 });
  g.permit(); g.display("にゃ。", "cat");
  now += 600; assert.equal(g.permit({ burst: true }), false, "still being typed or read");
  now += 200; assert.equal(g.permit(), false, "a single touch waits"); assert.equal(g.permit({ burst: true }), "cat");
  g.display("今日の言葉は長い。", "other");
  for (let i = 0; i < 50; i++) { now += 200; assert.equal(g.permit({ burst: true }), false); }
});

test("pulses grow only during a run of touches", () => {
  let now = 0; const kinds = (count, burst) => { const s = new Set(); let seed = 5;
    const p = createContactPulse({ clock: () => now, random: () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) });
    for (let n = 0; n < 200; n++) { now += 200; const k = p.next({ burst, count }); if (k) s.add(k); } return [...s].sort(); };
  assert.deepEqual(kinds(1, false), ["nudge", "twitch"]);
  assert.deepEqual(kinds(4, true), ["press", "sway"]);
  assert.deepEqual(kinds(9, true), ["hop", "press", "sway"]);
  const t = createTouchTracker({ clock: () => now }); for (let i = 0; i < 5; i++) { now += 300; t.classify({}); }
  assert.equal(t.count, 5);
});

test("plain cat calls lead short replies without repeating within recent speech", () => {
  let seed = 3; const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const s = createSpeaker(random, { mood: () => "normal", record() {}, reflect: () => null });
  const said = Array.from({ length: 20 }, () => s.catReply("tap", null));
  assert.equal(new Set(said).size, 20);
  assert.ok(said.filter((t) => CAT_CALLS.includes(t)).length >= 9, said.join(" "));
});
