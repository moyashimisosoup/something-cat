"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const U = require("../usage.js"), S = require("../stats.js"), { createMetaMemory } = require("../cat.js");
const store = () => { const m = new Map(); return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const config = { projectId: "p", apiKey: "k", hosts: ["example.test"] };
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");

test("only the public site sends, an empty config sends nothing, and refusals are respected", () => {
  const box = {}; box.globalThis = box; vm.runInNewContext(read("usage-config.js"), box);
  const shipped = box.CAT_USAGE_CONFIG;
  assert.equal(U.allowed({ config: shipped, hostname: "moyashimisosoup.github.io" }), true);
  assert.equal(U.allowed({ config: shipped, hostname: "127.0.0.1" }), false);
  assert.equal(U.allowed({ config: { ...shipped, projectId: "" }, hostname: "moyashimisosoup.github.io" }), false);
  const base = { config, hostname: "example.test", navigator: {} };
  assert.equal(U.allowed(base), true);
  for (const x of [{ off: true }, { hostname: "localhost" }, { navigator: { doNotTrack: "1" } }, { navigator: { globalPrivacyControl: true } }, { navigator: { webdriver: true } }]) assert.equal(U.allowed({ ...base, ...x }), false);
});

test("a day's record uses the cat's own counts and carries no words", () => {
  let now = new Date(2026, 11, 24, 23, 50).getTime(); const s = store();
  const meta = createMetaMemory({ storage: s, clock: () => now });
  const u = U.create({ storage: s, clock: () => now, build: "abcdef0" });
  u.open(); assert.equal(u.row().touch, 0);
  meta.touch(); u.touch(); meta.speech("秘密の言葉。", { kind: "ordinary" }); u.spoke(); u.seconds(12.4);
  let r = u.row({ resting: true });
  assert.deepEqual([r.day, r.visitDays, r.opens, r.touchedOpens, r.touch, r.speech, r.seconds, r.leftResting, r.leftSilent], ["2026-12-24", 1, 1, 1, 1, 1, 12, 1, 0]);
  for (let i = 0; i < 3; i++) { meta.touch(); meta.silent(); u.touch(); }
  r = u.row(); assert.equal(r.leftSilent, 1); assert.equal(r.quiet, 3);
  assert.doesNotMatch(JSON.stringify(r), /秘密/);
  now += 20 * 60000; r = u.row();
  assert.deepEqual([r.day, r.visitDays, r.opens, r.touchedOpens, r.touch], ["2026-12-25", 2, 1, 1, 0]);
  const again = U.create({ storage: s, clock: () => now }); again.open();
  assert.equal(again.id, u.id); assert.equal(again.row().opens, 2); assert.equal(again.row().touchedOpens, 1);
});

test("someone who knew the cat before counting began is not new", () => {
  const s = store(), at = new Date(2026, 11, 24, 12).getTime();
  s.setItem("something-cat.meta.v1", JSON.stringify({ days: [{}, {}, {}] }));
  const u = U.create({ storage: s, clock: () => at }); u.open(); assert.equal(u.row().visitDays, 4);
});

test("a sent record reads back as the same numbers", () => {
  const u = U.create({ storage: store(), build: "abc1234" }); u.touch(); const row = u.row();
  const [url, init] = U.request(config, u.id, row);
  assert.match(url, /^https:\/\/firestore\.googleapis\.com\/v1\/projects\/p\//); assert.equal(init.headers["Content-Type"], "text/plain");
  const back = S.parse(JSON.parse(init.body).writes[0].update);
  assert.equal(back.id, u.id); for (const k of Object.keys(back)) if (k !== "id") assert.equal(back[k], row[k], k);
  assert.equal(S.parse({ name: "x/bad", fields: {} }), null);
  assert.match(U.newId(), /^[a-z0-9]{20}$/);
});

test("the report counts people, touches and days without inventing values", () => {
  const row = (id, day, touch, extra = {}) => ({ id, day, build: "a", visitDays: 1, opens: 1, touchedOpens: 1, seconds: 30, leftResting: 0, leftSilent: 0, touch, speech: touch, quiet: 0, rest: 0, lookup: 0, search: 0, ...extra });
  const r = S.report([row("a", "2026-12-23", 4), row("a", "2026-12-24", 6, { visitDays: 2, quiet: 6, leftSilent: 1 }), row("b", "2026-12-24", 0), row("c", "2026-11-01", 99)], "2026-12-24", 7);
  assert.equal(r.total.people, 2); assert.equal(r.total.visits, 3); assert.equal(r.total.touches, 5); assert.equal(r.total.returned, 0.5);
  assert.equal(r.total.answered, 10 / 16); assert.equal(r.total.leftSilent, 0.5); assert.equal(r.days.length, 7);
  assert.deepEqual([r.days[6].touched, r.days[6].only], [1, 1]); assert.equal(r.bins.reduce((n, b) => n + b.people, 0), 3);
  assert.equal(S.summary([]).touches, null);
});

test("the owner's visit reads recent records and removes only those over a year old", async (t) => {
  const calls = [], name = "projects/p/databases/(default)/documents/cat_stats_days/abcdefghijklmnopqrst_2025-01-01";
  const report = "projects/p/databases/(default)/documents/cat_reports/abcdefghijklmnopqrst";
  t.mock.method(globalThis, "fetch", async (url, init) => {
    const body = JSON.parse(init.body); calls.push([url.split(":").at(-1), body]);
    const from = body.structuredQuery?.from[0].collectionId; return { ok: true, json: async () => [{ document: { name: from === "cat_reports" ? report : name, fields: {} } }] };
  });
  assert.deepEqual(await S.fetchRows(config, "t", "2026-09-26"), { rows: [], full: false });
  assert.equal(await S.removeExpired(config, "t", "2026-12-24"), 2);
  const f = calls[1][1].structuredQuery.where.fieldFilter;
  assert.deepEqual([f.op, f.value.stringValue], ["LESS_THAN", "2025-12-22"]); assert.deepEqual(calls[2][1].structuredQuery.where, calls[1][1].structuredQuery.where);
  assert.deepEqual(calls[3], ["commit", { writes: [{ delete: name }, { delete: report }] }]);
});

test("report and notice pages are published; the report is not linked or indexed", () => {
  const stage = read("scripts/stage-site.sh");
  for (const f of ["usage-config.js", "usage.js", "about-usage.html", "stats.html", "stats.css", "stats.js"]) assert.ok(stage.includes(f), f);
  assert.doesNotMatch(read("index.html"), /stats\.html/); assert.match(read("stats.html"), /noindex/);
  assert.match(read("index.html"), /id="usage-notice"[^>]* hidden/);
  assert.doesNotMatch(read("stats.js"), /innerHTML/);
});

test("a report names one story and the line, never the visitor, and is sent once", async () => {
  const s = store(), calls = [], data = { factId: "wonder:baikal/whisker", category: "x", label: "y", spoken: "猫のヒゲでいうと、2.8万本ぶんの深さだよ。" };
  let ok = false; const r = U.createReports({ config, storage: s, build: () => "abc1234", post: async (...a) => { calls.push(a); return { ok }; } });
  assert.equal(await r.send(data), false); assert.equal(r.has(data), false);
  ok = true; assert.equal(await r.send(data), true); assert.equal(r.has(data), true);
  assert.equal(U.createReports({ config, storage: s }).has(data), true);
  const doc = JSON.parse(calls[1][1].body).writes[0].update, back = S.parseReport(doc);
  assert.deepEqual(Object.keys(doc.fields).sort(), ["build", "day", "expiresAt", "item", "line", "state", "v"]);
  assert.deepEqual([back.item, back.line, back.build, back.state], [data.factId, data.spoken, "abc1234", "new"]);
  const broken = U.createReports({ config, storage: store(), post: async () => { throw new Error("offline"); } });
  assert.equal(await broken.send(data), false);
});

test("reports about the same story are read together, unchecked ones first", () => {
  const r = (item, state, day) => ({ name: item + day, item, line: item + "の話", state, day, build: "a" });
  const g = S.groupReports([r("a", "right", "2026-12-25"), r("b", "new", "2026-12-26"), r("b", "fixed", "2026-12-27")]);
  assert.deepEqual(g.map((x) => [x.item, x.count, x.state, x.names.length]), [["b", 2, "new", 1], ["a", 1, "right", 0]]);
  assert.match(S.reportText(g), /^- b（2件/); assert.equal(S.parseReport({ name: "x", fields: {} }), null);
});
