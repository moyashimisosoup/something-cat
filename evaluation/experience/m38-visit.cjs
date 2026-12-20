"use strict";
// M38 reproducible visit measurement. Synthetic only: fixed dates, fixed
// seeds, virtual clock. No real user data, no production frequency change.
//
// Timing model (matches createSpeechPresenter + visit-probe.cjs):
//   show -> typing (speechTypingPlan, except fish shout / single glyph /
//   reduced motion) -> hold (speechHold) -> gate.display("") at that
//   moment, which starts the gate cooldown from the actual end time.
const C = require("../../cat.js"), D = require("../../daily-topic.js");
const { setup, rng, isDaily, displayDuration } = require("./audit.cjs");

const iso = ms => new Date(ms).toISOString();
const civilDay = ms => D.civil(ms)?.day ?? null;

function voiceOf(text, meta) {
  return C.CAT_MURMURS.includes(text) || meta.kind === "contact_murmur" ||
    meta.kind === "gesture" || meta.kind.startsWith("rest_") ? "cat" : "other";
}

// One returning visitor: storage persists across visits, gate/rest are
// per-visit (page load), speaker/memory are rebuilt per visit like a reload.
function createVisitor({ seed = 1, extraPolicy = "production" } = {}) {
  const map = new Map();
  const storage = { getItem: k => map.get(k) || null, setItem: (k, v) => map.set(k, v) };
  const random = rng(seed);
  let now = 0;
  const clock = () => now;
  const log = [];
  const extraHistory = []; // {day, form, id} for the dispersed policy
  let dispersedState = null;

  function wrappedDaily(policy) {
    const real = D.create({ clock, random, storage });
    let primary = null, gap = 0, gapDay = null;
    const todayIds = () => extraHistory.filter(x => x.day === civilDay(now)).map(x => x.id);
    return {
      next() { const q = real.next(); if (q) primary = q; return q; },
      extra({ fresh = () => true } = {}) {
        const c = D.civil(now); if (!c || !primary || civilDay(now) !== primary.meta.day) return null;
        if (gapDay !== c.day) { gapDay = c.day; gap = 0; }
        const today = todayIds();
        if (today.length >= D.EXTRA_LIMIT) return null;
        const minGap = today.length ? D.EXTRA_GAP : D.FIRST_EXTRA_GAP;
        gap = Math.min(minGap, gap + 1);
        if (gap < minGap) return null;
        const draw = random();
        if (!(draw < (today.length ? D.EXTRA_CHANCE : D.FIRST_EXTRA_CHANCE))) {
          if (!today.length) gap = 0;
          return null;
        }
        // Recent ids from the last 10 visited days, mirroring daily-topic.
        const days = [...new Set(extraHistory.map(x => x.day).filter(d => d < c.day))].sort((a, b) => a - b).slice(-10);
        const recent = extraHistory.filter(x => days.includes(x.day)).map(x => x.id);
        const all = D.variedCandidates(now, [primary.meta.dailyTopicId, ...today], recent);
        const exact = all.find(x => ["birthday", "anniversary"].includes(x.meta.dailyForm) && fresh(x.text, x.meta));
        let q = exact || null;
        if (!q && policy === "legacy") {
          // Pre-adoption production choice: word first, then candidate order.
          q = all.find(x => x.meta.dailyForm === "word" && fresh(x.text, x.meta))
            || all.find(x => fresh(x.text, x.meta)) || null;
        }
        if (!q) {
          // Disperse across word / living / cat / waka by longest-unused
          // category in extra history; word gets no priority here.
          const group = f => f === "word" ? "word" : ["fish", "animal"].includes(f) ? "living"
            : f === "cat" ? "cat" : f === "waka" ? "waka" : "other";
          const lastUsed = g => {
            for (let i = extraHistory.length - 1; i >= 0; i--)
              if (group(extraHistory[i].form) === g) return i;
            return -1;
          };
          const groups = ["word", "living", "cat", "waka"]
            .filter(g => all.some(x => group(x.meta.dailyForm) === g && fresh(x.text, x.meta)))
            .sort((a, b) => lastUsed(a) - lastUsed(b));
          for (const g of groups) {
            const inGroup = all.filter(x => group(x.meta.dailyForm) === g && fresh(x.text, x.meta));
            if (g === "living" && inGroup.length) {
              // Alternate fish/animal instead of always taking the first fish.
              const lastForm = f => {
                for (let i = extraHistory.length - 1; i >= 0; i--)
                  if (extraHistory[i].form === f) return i;
                return -1;
              };
              const forms = [...new Set(inGroup.map(x => x.meta.dailyForm))]
                .sort((a, b) => lastForm(a) - lastForm(b));
              q = inGroup.find(x => x.meta.dailyForm === forms[0]);
            } else q = inGroup[0] || null;
            if (q) break;
          }
          if (!q) q = all.find(x => fresh(x.text, x.meta)) || null;
        }
        if (!q) return null;
        extraHistory.push({ day: c.day, form: q.meta.dailyForm, id: q.meta.dailyTopicId });
        // Persist in the production EXTRA_KEY shape so primary selection on
        // later days sees the same recent history as the current policy.
        try {
          const byDay = new Map();
          for (const x of extraHistory) byDay.set(x.day, [...(byDay.get(x.day) || []), x.id]);
          storage.setItem(D.EXTRA_KEY, JSON.stringify({ version: 1,
            history: [...byDay].sort((a, b) => a[0] - b[0]).slice(-62).map(([day, ids]) => ({ day, ids })) }));
        } catch {}
        gap = 0;
        return q;
      }
    };
  }

  // visits: [{at, taps, interval, region, burst}] ; taps may be
  // {untilSpoken:n, max:m} for the "5 utterances" scenario.
  function run(visits) {
    const summaries = [];
    for (const visit of visits) {
      now = visit.at;
      const r = setup(clock, random, storage);
      if (extraPolicy === "legacy" || extraPolicy === "dispersed") {
        // Rebuild speaker with the dispersed daily provider, same memory.
        const daily = wrappedDaily(extraPolicy);
        r.speaker = C.createSpeaker(random, r.memory, {
          clock, dailyTopic: daily,
          metaSpeaker: C.createMetaSpeaker(r.meta, { clock, random }),
          relationship: C.createRelationshipSpeaker(r.meta, { random }),
          environmentThought: fresh => r.env.afterthought({ fresh }),
          onEmit: (text, m) => r.meta.speech(text, m)
        });
        r.daily = daily;
      }
      const gate = C.createSpeechGate({ clock, random });
      const rest = C.createRestController({ clock, random, storage });
      const maxTaps = typeof visit.taps === "number" ? visit.taps : visit.taps.max;
      const untilSpoken = typeof visit.taps === "number" ? Infinity : visit.taps.untilSpoken;
      let end = -Infinity, spoken = 0, silent = 0, dailyIds = [];
      for (let j = 0; j < maxTaps && spoken < untilSpoken; j++) {
        const target = visit.at + j * (visit.interval ?? 5500);
        if (end <= target) { now = end === -Infinity ? target : end; if (end !== -Infinity) gate.display(""); end = -Infinity; }
        now = target;
        const region = visit.region || ["head", "body", "tail", "belly"][j % 4];
        const gesture = visit.burst && j > 0 ? "rapid" : "tap";
        r.meta.touch({ region, resting: rest.status().resting });
        const reaction = rest.touch(gesture, r.memory.mood(random));
        if (reaction.kind === "rest_start") r.meta.rest();
        const permit = gate.permit({ special: !reaction.normal && !!reaction.text, burst: !!visit.burst && j > 0, resting: reaction.resting });
        const entry = {
          date: iso(now).slice(0, 10), day: civilDay(now), at: iso(now), tap: j + 1,
          region, gesture, spoken: false, text: null, kind: null,
          dailyTopicId: null, dailyForm: null, dailyEntity: null, typingMs: 0, holdMs: 0,
          displayEndsAt: null, silentReason: null, interrupted: null
        };
        if (!permit) {
          entry.silentReason = end !== -Infinity ? "display_visible" : reaction.resting ? "resting_cooldown" : "gate_cooldown";
          r.memory.record("", { kind: "quiet_touch" }); r.meta.silent(); silent++;
          log.push(entry); continue;
        }
        const text = reaction.normal
          ? (permit === "cat" ? r.speaker.catReply(gesture, region) : r.speaker.next(gesture, region))
          : r.speaker.interject(reaction.text, { kind: reaction.kind });
        const e = r.memory.snapshot().events.at(-1);
        if (!text) { entry.silentReason = "no_text"; r.meta.silent(); silent++; log.push(entry); continue; }
        const meta = e.meta, voice = voiceOf(text, meta);
        const typing = C.speechStyle(text) === "fish" ? 0 : C.speechTypingPlan(text).reduce((n, p) => n + p.delay, 0);
        entry.spoken = true; entry.text = text; entry.kind = meta.kind;
        entry.typingMs = typing; entry.holdMs = C.speechHold(text, voice);
        end = now + displayDuration(text, voice);
        entry.displayEndsAt = iso(end);
        if (isDaily(meta)) {
          entry.dailyTopicId = meta.dailyTopicId; entry.dailyForm = meta.dailyForm; entry.dailyEntity = meta.dailyEntity || meta.dailyTopicId;
          dailyIds.push(meta.dailyTopicId);
          if (extraPolicy === "production" && dailyIds.length > 1)
            extraHistory.push({ day: entry.day, form: meta.dailyForm, id: meta.dailyTopicId });
        }
        gate.display(text, voice); spoken++;
        log.push(entry);
      }
      summaries.push({
        date: iso(visit.at).slice(0, 10), day: civilDay(visit.at),
        taps: spoken + silent, spoken, silent,
        dailyIds, dailyForms: log.filter(x => x.day === civilDay(visit.at) && x.dailyForm).map(x => x.dailyForm)
      });
    }
    return summaries;
  }
  return { run, log, extraHistory, storage };
}

const noon = (y, m, d) => new Date(y, m - 1, d, 12).getTime();
function datesInYear(year, filter = () => true) {
  const out = [];
  for (let n = 1; ; n++) {
    const d = new Date(year, 0, n, 12);
    if (d.getFullYear() !== year) break;
    if (filter(d)) out.push(d.getTime());
  }
  return out;
}

function summarize(log, summaries) {
  const spoken = log.filter(x => x.spoken), silent = log.filter(x => !x.spoken);
  const kinds = {}, forms = {}, silentReasons = {};
  for (const x of spoken) { kinds[x.kind] = (kinds[x.kind] || 0) + 1; if (x.dailyForm) forms[x.dailyForm] = (forms[x.dailyForm] || 0) + 1; }
  for (const x of silent) silentReasons[x.silentReason] = (silentReasons[x.silentReason] || 0) + 1;
  // Reappearance interval per daily topic id (days between showings).
  const seen = new Map(), gaps = [];
  for (const x of spoken) {
    if (!x.dailyTopicId) continue;
    const key = x.dailyEntity || x.dailyTopicId;
    if (seen.has(key)) gaps.push({ id: key, gapDays: x.day - seen.get(key) });
    seen.set(key, x.day);
  }
  // Consecutive spoken pairs: same ending / high bigram similarity.
  const ending = t => t.replace(/[。！？!?…\s]+$/u, "").slice(-4);
  const bigrams = t => { const s = t.replace(/\s/g, ""); const set = new Set(); for (let i = 0; i + 1 < s.length; i++) set.add(s.slice(i, i + 2)); return set; };
  let sameEnding = 0; const similar = [];
  for (let i = 1; i < spoken.length; i++) {
    const a = spoken[i - 1], b = spoken[i];
    if (a.day !== b.day) continue;
    if (ending(a.text) && ending(a.text) === ending(b.text)) sameEnding++;
    const A = bigrams(a.text), B = bigrams(b.text);
    const inter = [...A].filter(x => B.has(x)).length;
    const jaccard = A.size + B.size - inter ? inter / (A.size + B.size - inter) : 0;
    if (jaccard >= 0.5 && a.text !== b.text)
      similar.push({ date: b.date, jaccard: Math.round(jaccard * 100) / 100, a: a.text, b: b.text });
  }
  const dupDaily = summaries.filter(s => new Set(s.dailyIds).size !== s.dailyIds.length).length;
  return {
    visits: summaries.length, taps: log.length, spoken: spoken.length, silent: silent.length,
    silentRate: log.length ? Math.round(silent.length / log.length * 1000) / 1000 : 0,
    kinds, dailyForms: forms, silentReasons,
    dailyPerVisitMax: Math.max(0, ...summaries.map(s => s.dailyIds.length)),
    visitsWithDuplicateDailyId: dupDaily,
    reappearance: {
      count: gaps.length,
      minGapDays: gaps.length ? Math.min(...gaps.map(g => g.gapDays)) : null,
      sameDayRepeats: gaps.filter(g => g.gapDays === 0).length,
      shortest: gaps.sort((a, b) => a.gapDays - b.gapDays).slice(0, 10)
    },
    consecutiveSameEnding: sameEnding,
    similarConsecutive: similar.slice(0, 20), similarConsecutiveCount: similar.length
  };
}

function scenario(name, visits, seed = 20261220) {
  const v = createVisitor({ seed });
  const summaries = v.run(visits);
  return { name, summary: summarize(v.log, summaries), visits: summaries, log: v.log };
}

function scenarios() {
  const day = noon(2026, 12, 20);
  const out = {};
  out.firstTap = scenario("first-tap", [{ at: day, taps: 1 }]);
  out.fiveTaps = scenario("five-taps-5.5s", [{ at: day, taps: 5, interval: 5500 }]);
  out.fiveSpoken = scenario("until-five-spoken", [{ at: day, taps: { untilSpoken: 5, max: 40 }, interval: 5500 }]);
  out.thirtyTaps = scenario("thirty-taps-5.5s", [{ at: day, taps: 30, interval: 5500 }]);
  out.burst = scenario("burst-30x200ms", [{ at: day, taps: 30, interval: 200, burst: true }]);
  out.revisit = scenario("revisit-same-day-and-next", [
    { at: day, taps: 5, interval: 5500 },
    { at: day + 3 * 3600000, taps: 5, interval: 5500 },
    { at: noon(2026, 12, 21), taps: 5, interval: 5500 }
  ]);
  out.dayCrossing = scenario("day-crossing-23:58", [
    { at: new Date(2026, 11, 20, 23, 58).getTime(), taps: 12, interval: 30000 }
  ]);
  out.gap30 = scenario("thirty-day-gap", [
    { at: noon(2026, 11, 20), taps: 5, interval: 5500 },
    { at: noon(2026, 12, 20), taps: 5, interval: 5500 }
  ]);
  out.weekends2026 = scenario("weekends-only-2026",
    datesInYear(2026, d => [0, 6].includes(d.getDay())).map(at => ({ at, taps: 5, interval: 5500 })));
  out.leap2028 = scenario("leap-window-2028",
    [noon(2028, 2, 27), noon(2028, 2, 28), noon(2028, 2, 29), noon(2028, 3, 1)]
      .map(at => ({ at, taps: 5, interval: 5500 })));
  out.daily2026 = scenario("daily-noon-2026-5taps",
    datesInYear(2026).map(at => ({ at, taps: 5, interval: 5500 })));
  out.daily2028 = scenario("daily-noon-2028-5taps",
    datesInYear(2028).map(at => ({ at, taps: 5, interval: 5500 })));
  return out;
}

// Extra-slot policy comparison: same dates, same seed, persistent visitor.
// "legacy" reproduces the pre-adoption word-first choice; "production" is
// the adopted M38 dispersion in daily-topic.js. Gap/chance/limit and
// anniversary priority are identical in both.
function compareExtraPolicies({ year = 2026, interval = 5500, seed = 20261220, limitDays = Infinity } = {}) {
  const results = {};
  for (const policy of ["legacy", "production"]) {
    const v = createVisitor({ seed, extraPolicy: policy });
    const summaries = v.run(datesInYear(year).slice(0, limitDays).map(at => ({ at, taps: 5, interval })));
    const s = summarize(v.log, summaries);
    const extras = summaries.flatMap(x => x.dailyForms.slice(1));
    const firstExtras = summaries.map(x => x.dailyForms[1]).filter(Boolean);
    const count = arr => arr.reduce((o, f) => (o[f] = (o[f] || 0) + 1, o), {});
    results[policy] = {
      visits: summaries.length, spoken: s.spoken, silent: s.silent,
      visitsWithExtra: firstExtras.length,
      firstExtraForms: count(firstExtras),
      extraForms: count(extras), extraTotal: extras.length,
      wordShareOfExtras: extras.length ? Math.round(extras.filter(f => f === "word").length / extras.length * 1000) / 1000 : 0,
      distinctDailyIds: new Set(summaries.flatMap(x => x.dailyIds)).size,
      dailyPerVisitMax: s.dailyPerVisitMax,
      visitsWithDuplicateDailyId: s.visitsWithDuplicateDailyId,
      primaryForms: count(summaries.map(x => x.dailyForms[0]).filter(Boolean))
    };
  }
  return { year, interval, seed, results };
}

// Drive the production presenter with a virtual clock and a minimal DOM
// stub (same shape as tests/cat.test.cjs) to verify typing -> hold -> clear.
function presenterTiming() {
  function runCase(text, { reduced = false } = {}) {
    let now = 0, serial = 0;
    const jobs = new Map();
    const node = () => {
      const c = new Set();
      return { textContent: "", dataset: {}, classList: { add: x => c.add(x), remove: x => c.delete(x), contains: x => c.has(x) },
        style: { setProperty() {} }, removeAttribute() {}, setAttribute() {}, remove() {}, offsetWidth: 1 };
    };
    const speech = node(); let glyphs = [], announced = [];
    Object.defineProperty(speech, "textContent", {
      get: () => glyphs.map(x => x.textContent).join(""),
      set: v => { glyphs = v ? [{ textContent: v }] : []; }
    });
    speech.ownerDocument = { createElement: node };
    speech.replaceChildren = (...x) => { glyphs = x; };
    speech.cloneNode = () => node();
    const presenter = C.createSpeechPresenter(speech, { appendChild() {} }, {
      schedule: (f, ms) => { const id = ++serial; jobs.set(id, { f, at: now + ms }); return id; },
      cancel: id => jobs.delete(id), reduced: () => reduced,
      announce: (t) => announced.push({ t, at: now })
    });
    presenter.show(text, "other");
    const voice = speech.dataset.voice;
    let typingDoneAt = speech.dataset.typing ? null : 0;
    while (jobs.size) {
      const [id, job] = [...jobs].sort((a, b) => a[1].at - b[1].at)[0];
      jobs.delete(id); now = job.at; job.f();
      if (typingDoneAt === null && !speech.dataset.typing) typingDoneAt = now;
      if (now > 120000) break;
    }
    const cleared = announced.find(a => a.t === "");
    return { text, reduced, voice, typingDoneAt,
      clearedAt: cleared ? cleared.at : null,
      formulaMs: displayDuration(text, "other"), holdMs: C.speechHold(text, "other") };
  }
  return [
    runCase("今日の言葉は「木漏れ日」。"),
    runCase(C.FISH[0].name),
    runCase("今日の言葉は「木漏れ日」。", { reduced: true }),
    runCase("猫。")
  ];
}

if (require.main === module) {
  const out = { presenter: presenterTiming(), scenarios: {}, extraComparison: [
    compareExtraPolicies({ interval: 5500 }), compareExtraPolicies({ interval: 10000 })] };
  for (const [k, v] of Object.entries(scenarios())) out.scenarios[k] = v.summary;
  console.log(JSON.stringify(out, null, 2));
}
module.exports = { createVisitor, scenario, scenarios, summarize, compareExtraPolicies, presenterTiming, datesInYear, noon };
