const { test } = require("node:test");
const assert = require("node:assert/strict");
const W = require("./world-state.js");
const DAILY = require("../../daily-topic.js");

// Local noon avoids DST edge effects; civil() only reads y/m/d.
const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h).getTime();
const memStorage = () => {
  const map = new Map();
  return { map, getItem: k => map.has(k) ? map.get(k) : null, setItem: (k, v) => map.set(k, String(v)) };
};
const visitDay = (world, y, m, d) => world.visit({ at: at(y, m, d), foreground: true, interacted: true });

test("civil day matches daily-topic.js civil()", () => {
  for (const t of [at(2026, 12, 20), at(2024, 2, 29), at(2027, 1, 1), at(2026, 3, 8, 3), at(2026, 11, 1, 1)]) {
    assert.deepEqual(W.civil(t), DAILY.civil(t));
  }
  assert.equal(W.civil(NaN), null);
});

test("growth stages at 2/4/7/14/30 visit days, no streak required", () => {
  const expect = [[0,"none"],[1,"none"],[2,"sprout"],[3,"sprout"],[4,"seedling"],[6,"seedling"],
    [7,"twig"],[13,"twig"],[14,"young"],[29,"young"],[30,"tree"],[90,"tree"],[365,"tree"]];
  for (const [days, id] of expect) assert.equal(W.stageFor(days).id, id, `days=${days}`);
});

test("background randomness is deterministic and independent per salt", () => {
  assert.equal(W.dayRandom(20000, 101), W.dayRandom(20000, 101));
  assert.notEqual(W.dayRandom(20000, 101), W.dayRandom(20000, 102));
  assert.notEqual(W.dayRandom(20000, 101), W.dayRandom(20001, 101));
  for (let d = 19000; d < 20000; d++) {
    const r = W.dayRandom(d, 201);
    assert.ok(r >= 0 && r < 1);
  }
});

test("qualifying visit counts once per day; brief/hidden/load-only do not", () => {
  const world = W.createWorld({ storage: memStorage() });
  assert.equal(world.visit({ at: at(2026,12,20), foreground: true, visibleSeconds: 3 }).counted, false);
  assert.equal(world.visit({ at: at(2026,12,20), foreground: false, visibleSeconds: 60, interacted: true }).counted, false);
  assert.equal(world.visit({ at: at(2026,12,20), foreground: true, visibleSeconds: 5 }).counted, true);
  const again = world.visit({ at: at(2026,12,20,23), foreground: true, interacted: true });
  assert.equal(again.counted, false);
  assert.equal(again.reason, "already-counted-today");
  assert.equal(world.snapshot().visitDays, 1);
  assert.equal(visitDay(world, 2026, 12, 21).counted, true);
  assert.equal(world.snapshot().visitDays, 2);
  assert.equal(world.snapshot().visitDays, 2);
});

test("same-day detail and mouse plan are never redrawn", () => {
  const storage = memStorage();
  const a = W.createWorld({ storage });
  // Grow to a tree first.
  for (let i = 0; i < 30; i++) visitDay(a, 2026, 11, 1 + i > 30 ? 30 : 1 + i);
  const first = visitDay(a, 2026, 12, 20);
  const second = W.createWorld({ storage }).visit({ at: at(2026,12,20,22), foreground: true, interacted: true });
  assert.deepEqual(second.scene.detail, first.scene.detail);
  assert.equal(second.scene.mousePlan, first.scene.mousePlan);
});

test("year boundary and leap day count as ordinary consecutive days", () => {
  const world = W.createWorld({ storage: memStorage() });
  assert.equal(visitDay(world, 2026, 12, 31).counted, true);
  assert.equal(visitDay(world, 2027, 1, 1).counted, true);
  const leap = W.createWorld({ storage: memStorage() });
  assert.equal(visitDay(leap, 2024, 2, 28).counted, true);
  assert.equal(visitDay(leap, 2024, 2, 29).counted, true);
  assert.equal(visitDay(leap, 2024, 3, 1).counted, true);
  assert.equal(leap.snapshot().visitDays, 3);
});

test("clock rollback never farms days; far-future stored date rebases", () => {
  const world = W.createWorld({ storage: memStorage() });
  visitDay(world, 2026, 12, 20);
  const back = visitDay(world, 2026, 12, 19);
  assert.equal(back.counted, false);
  assert.equal(back.reason, "clock-rollback");
  assert.equal(world.snapshot().visitDays, 1);
  // Stored last day implausibly far in the future (clock was wrong).
  const storage = memStorage();
  storage.setItem(W.EVAL_KEY, JSON.stringify({ version: 1, lastCountedDay: W.civil(at(2028,6,1)).day, visitDays: 9, shownMouseDays: [], mouseSpeechDay: null, events: [], daily: null }));
  const recovered = W.createWorld({ storage });
  const r = visitDay(recovered, 2026, 12, 20);
  assert.equal(r.reason, "future-date-rebased");
  assert.equal(r.counted, false);           // rebase grants no free day
  assert.equal(recovered.snapshot().visitDays, 9); // growth is kept
  assert.equal(visitDay(recovered, 2026, 12, 21).counted, true); // resumes
});

test("corrupt or refusing storage falls back to in-memory cat-only safety", () => {
  const corrupt = memStorage();
  corrupt.setItem(W.EVAL_KEY, "{not json");
  const a = W.createWorld({ storage: corrupt });
  assert.equal(visitDay(a, 2026, 12, 20).counted, true);
  const refusing = { getItem() { throw new Error("denied"); }, setItem() { throw new Error("denied"); } };
  const b = W.createWorld({ storage: refusing });
  const r = visitDay(b, 2026, 12, 20);
  assert.equal(r.counted, true);
  assert.equal(r.persistent, false);
  assert.equal(b.isPersistent(), false);
  const none = W.createWorld({ storage: null });
  assert.equal(visitDay(none, 2026, 12, 20).scene.stage, "none");
});

test("multi-tab merge never loses counted days or shown mouse days", () => {
  const storage = memStorage();
  const tabA = W.createWorld({ storage });
  const tabB = W.createWorld({ storage });
  visitDay(tabA, 2026, 12, 20);
  visitDay(tabB, 2026, 12, 20);            // same day in another tab
  assert.equal(tabB.snapshot().visitDays, 1);
  visitDay(tabB, 2026, 12, 21);
  const merged = visitDay(tabA, 2026, 12, 22);
  assert.equal(merged.scene.visitDays, 3);
  const m = W.mergeStates(
    { version:1, lastCountedDay:10, visitDays:5, shownMouseDays:[3], mouseSpeechDay:null, events:[{day:3,id:"fruit"}], daily:null },
    { version:1, lastCountedDay:9, visitDays:4, shownMouseDays:[4], mouseSpeechDay:9, events:[{day:3,id:"fruit"},{day:4,id:"petal"}], daily:null });
  assert.equal(m.visitDays, 5);
  assert.deepEqual(m.shownMouseDays, [3, 4]);
  assert.equal(m.events.length, 2);
});

test("mouse traces at 7 days, familiarity needs 14 days and 2 shown days", () => {
  const day = W.civil(at(2026,12,20)).day;
  assert.equal(W.sceneFor({ visitDays: 6, day, month: 12 }).traces, false);
  assert.equal(W.sceneFor({ visitDays: 7, day, month: 12 }).traces, true);
  assert.equal(W.sceneFor({ visitDays: 14, day, month: 12, shownMouseDays: [day - 3] }).familiar, false);
  assert.equal(W.sceneFor({ visitDays: 14, day, month: 12, shownMouseDays: [day - 3, day - 1] }).familiar, true);
  assert.equal(W.sceneFor({ visitDays: 13, day, month: 12, shownMouseDays: [day - 3, day - 1] }).familiar, false);
  // No mouse plan before 14 visit days, whatever the draw.
  for (let d = day; d < day + 365; d++) {
    assert.equal(W.sceneFor({ visitDays: 13, day: d, month: 12 }).mousePlan, false);
  }
});

test("only actually-presented mouse appearances are recorded", () => {
  const storage = memStorage();
  const world = W.createWorld({ storage });
  for (let i = 0; i < 14; i++) visitDay(world, 2026, 12, 1 + i);
  assert.equal(world.recordMousePresented({ at: at(2026,12,14), visible: false }).recorded, false);
  assert.equal(world.recordMousePresented({ at: at(2026,12,14), visible: true, context: { panelOpen: true } }).recorded, false);
  assert.equal(world.recordMousePresented({ at: at(2026,12,14), visible: true, context: { hidden: true } }).recorded, false);
  assert.equal(world.recordMousePresented({ at: at(2026,12,14), visible: true, context: {} }).recorded, true);
  assert.equal(world.snapshot().shownMouseDays.length, 1);
});

test("priority gate yields to speech, panel, rest, commands and environment", () => {
  assert.equal(W.canPresentMouse({}).ok, true);
  for (const ctx of [{ catSpeaking: true }, { chainPending: true }, { commandPending: true },
                     { resting: true }, { panelOpen: true }, { inputFocused: true },
                     { hidden: true }, { environmentActive: true }, { environmentMouseActive: true },
                     { msSinceInteraction: 1000 }]) {
    assert.equal(W.canPresentMouse(ctx).ok, false, JSON.stringify(ctx));
  }
  assert.equal(W.canPresentMouse({ msSinceInteraction: 20000 }).ok, true);
  // Never two mice: root mouse suppresses environment mouse only.
  assert.equal(W.shouldSuppressEnvironmentMouse({ mousePresentedToday: true }, "mouse"), true);
  assert.equal(W.shouldSuppressEnvironmentMouse({ mouseActive: true }, "mouse"), true);
  assert.equal(W.shouldSuppressEnvironmentMouse({ mousePresentedToday: true }, "butterfly"), false);
  assert.equal(W.shouldSuppressEnvironmentMouse({}, "mouse"), false);
});

test("talking mouse: familiar only, 20% draw, once a day, never over the cat", () => {
  const storage = memStorage();
  const world = W.createWorld({ storage });
  for (let i = 0; i < 14; i++) visitDay(world, 2026, 12, 1 + i);
  // Not familiar yet: silent leaf variant.
  assert.equal(world.tapMouse({ at: at(2026,12,14), random: () => 0 }).action, "leaf");
  world.recordMousePresented({ at: at(2026,12,13), visible: true, context: {} });
  world.recordMousePresented({ at: at(2026,12,14), visible: true, context: {} });
  assert.equal(world.tapMouse({ at: at(2026,12,14), random: () => 0, catSpeaking: true }).action, "leaf");
  assert.equal(world.tapMouse({ at: at(2026,12,14), random: () => 0.5 }).action, "leaf");
  const spoke = world.tapMouse({ at: at(2026,12,14), random: () => 0.1 });
  assert.equal(spoke.action, "speak");
  assert.equal(spoke.speaker, "mouse");
  assert.ok(W.MOUSE_LINES.includes(spoke.text));
  assert.equal(world.tapMouse({ at: at(2026,12,14), random: () => 0 }).action, "leaf");
  assert.ok(W.MOUSE_LINES.length >= 12 && W.MOUSE_LINES.length <= 20);
  assert.equal(new Set(W.MOUSE_LINES).size, W.MOUSE_LINES.length);
});

test("seasonal scenes and creature candidate lines are complete and unique", () => {
  for (const season of ["spring", "summer", "autumn", "winter"]) {
    assert.ok(W.SEASON_SCENES[season].length >= 3, season);
  }
  const kinds = ["mouse","butterfly","leaf","light","yarn","fish","moth","feather"];
  const lines = [];
  for (const kind of kinds) {
    for (const phase of ["depart", "dream", "season"]) {
      const line = W.CREATURE_LINES[kind][phase];
      assert.ok(typeof line === "string" && line.length > 0, `${kind}/${phase}`);
      lines.push(line);
    }
  }
  assert.equal(lines.length, 24);
  assert.equal(new Set(lines).size, 24);
});

test("quiet days exist and mature details stay seasonal", () => {
  let quiet = 0, shown = 0;
  const start = W.civil(at(2026,1,1)).day;
  for (let i = 0; i < 365; i++) {
    const d = new Date((start + i) * 86400000);
    const detail = W.dailyDetail(start + i, W.seasonOf(d.getUTCMonth() + 1), "tree");
    if (detail) { shown++; assert.ok(Object.values(W.SEASON_SCENES).flat().includes(detail)); }
    else quiet++;
  }
  assert.ok(quiet > 90 && shown > 90, `quiet=${quiet} shown=${shown}`);
  assert.equal(W.dailyDetail(start, "spring", "none"), null);
});

test("evaluation key is separate from production keys", () => {
  assert.match(W.EVAL_KEY, /\.eval\./);
  assert.notEqual(W.EVAL_KEY, DAILY.KEY);
  assert.notEqual(W.EVAL_KEY, DAILY.EXTRA_KEY);
});
