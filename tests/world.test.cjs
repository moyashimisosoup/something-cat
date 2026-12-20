"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const W = require("../world.js");

function memStorage() {
  const m = new Map();
  return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), _m: m };
}
const noon = (y, mo, d) => new Date(y, mo - 1, d, 12).getTime();

test("production key is separate from evaluation and existing keys", () => {
  assert.equal(W.PROD_KEY, "something-cat.evolving-world.v1");
  assert.notEqual(W.PROD_KEY, W.EVAL_KEY);
});

test("growth stages 2/4/7/14/30, everyone starts from sprout", () => {
  assert.equal(W.stageFor(0).id, "none");
  assert.equal(W.stageFor(1).id, "none");
  assert.equal(W.stageFor(2).id, "sprout");
  assert.equal(W.stageFor(4).id, "seedling");
  assert.equal(W.stageFor(7).id, "twig");
  assert.equal(W.stageFor(14).id, "young");
  assert.equal(W.stageFor(30).id, "tree");
});

test("relaxed thresholds: traces 4 days, familiar 7 days + 2 shown days", () => {
  const day = W.civil(noon(2026, 12, 20)).day;
  assert.equal(W.sceneFor({ visitDays: 3, day, month: 12 }).traces, false);
  assert.equal(W.sceneFor({ visitDays: 4, day, month: 12 }).traces, true);
  assert.equal(W.sceneFor({ visitDays: 7, day, month: 12, shownMouseDays: [day - 2] }).familiar, false);
  assert.equal(W.sceneFor({ visitDays: 7, day, month: 12, shownMouseDays: [day - 3, day - 2] }).familiar, true);
});

test("visit counts once per day, only on interaction or 5s foreground", () => {
  const st = memStorage();
  const w = W.createWorld({ storage: st });
  assert.equal(w.visit({ at: noon(2026, 12, 20), foreground: true, visibleSeconds: 2 }).counted, false);
  assert.equal(w.visit({ at: noon(2026, 12, 20), foreground: false, interacted: true }).counted, false);
  assert.equal(w.visit({ at: noon(2026, 12, 20), foreground: true, visibleSeconds: 5 }).counted, true);
  assert.equal(w.visit({ at: noon(2026, 12, 20), foreground: true, interacted: true }).reason, "already-counted-today");
  assert.equal(w.visit({ at: noon(2026, 12, 22), foreground: true, interacted: true }).counted, true);
  assert.equal(w.snapshot().visitDays, 2);
  assert.ok(st._m.has(W.PROD_KEY));
  assert.ok(!st._m.has(W.EVAL_KEY));
});

test("clock rollback cannot farm; far-future stored day rebases", () => {
  const w = W.createWorld({ storage: memStorage() });
  w.visit({ at: noon(2026, 12, 20), interacted: true });
  assert.equal(w.visit({ at: noon(2026, 12, 19), interacted: true }).reason, "clock-rollback");
  assert.equal(w.snapshot().visitDays, 1);
  const st = memStorage();
  st.setItem(W.PROD_KEY, JSON.stringify({ version: 1, lastCountedDay: W.civil(noon(2028, 6, 1)).day, visitDays: 5, shownMouseDays: [], mouseSpeechDay: null, events: [], daily: null }));
  const w2 = W.createWorld({ storage: st });
  assert.equal(w2.visit({ at: noon(2026, 12, 20), interacted: true }).reason, "future-date-rebased");
  assert.equal(w2.visit({ at: noon(2026, 12, 21), interacted: true }).counted, true);
});

test("storage denied or corrupt: runs memory-only, never throws", () => {
  const denied = { getItem() { throw new Error("x"); }, setItem() { throw new Error("x"); } };
  const w = W.createWorld({ storage: denied });
  assert.equal(w.visit({ at: noon(2026, 12, 20), interacted: true }).counted, true);
  assert.equal(w.isPersistent(), false);
  const st = memStorage(); st.setItem(W.PROD_KEY, "{broken");
  assert.equal(W.createWorld({ storage: st }).visit({ at: noon(2026, 12, 20), interacted: true }).counted, true);
});

test("mouse speech: familiar only, 20% draw, once a day, never over cat", () => {
  const st = memStorage();
  const day = W.civil(noon(2026, 12, 20)).day;
  st.setItem(W.PROD_KEY, JSON.stringify({ version: 1, lastCountedDay: day, visitDays: 10, shownMouseDays: [day - 3, day - 2], mouseSpeechDay: null, events: [], daily: null }));
  const w = W.createWorld({ storage: st });
  assert.equal(w.tapMouse({ at: noon(2026, 12, 20), random: () => 0.1, catSpeaking: true }).action, "leaf");
  assert.equal(w.tapMouse({ at: noon(2026, 12, 20), random: () => 0.9 }).action, "leaf");
  const r = w.tapMouse({ at: noon(2026, 12, 20), random: () => 0.1 });
  assert.equal(r.action, "speak"); assert.equal(r.speaker, "mouse");
  assert.ok(W.MOUSE_LINES.includes(r.text));
  assert.equal(w.tapMouse({ at: noon(2026, 12, 20), random: () => 0.1 }).reason, "already-spoke-today");
});

test("mouse presentation gate yields to speech/panel/rest/environment", () => {
  for (const ctx of [{ catSpeaking: true }, { panelOpen: true }, { resting: true },
                     { environmentActive: true }, { hidden: true }, { msSinceInteraction: 1000 }]) {
    assert.equal(W.canPresentMouse(ctx).ok, false);
  }
  assert.equal(W.canPresentMouse({ msSinceInteraction: 60000 }).ok, true);
  assert.equal(W.shouldSuppressEnvironmentMouse({ mousePresentedToday: true }, "mouse"), true);
  assert.equal(W.shouldSuppressEnvironmentMouse({ mousePresentedToday: true }, "leaf"), false);
});

test("other cat: rare, deterministic, only after 14 visit days", () => {
  let hits = 0;
  for (let d = 0; d < 365; d++) {
    const day = W.civil(noon(2026, 1, 1)).day + d;
    if (W.sceneFor({ visitDays: 30, day, month: 6 }).otherCatPlan) hits++;
    assert.equal(W.sceneFor({ visitDays: 13, day, month: 6 }).otherCatPlan, false);
  }
  assert.ok(hits > 5 && hits < 60, `hits=${hits}`);
});
