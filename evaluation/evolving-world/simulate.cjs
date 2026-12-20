"use strict";
/*
 * M43 fixed-seed simulation for the evolving-world prototype.
 * Model only: visit patterns and quiet-opportunity chances are stated
 * assumptions, not real-user statistics. Deterministic per seed.
 * Usage: TZ=Asia/Tokyo node evaluation/evolving-world/simulate.cjs [--json]
 */
const W = require("./world-state.js");

const START = W.civil(new Date(2026, 0, 1, 12).getTime()).day;
const monthOf = day => new Date(day * 86400000).getUTCMonth() + 1;

// quietChance: probability that a visit contains a first quiet moment in
// which a planned root mouse could actually be presented (no speech,
// panel, rest or recent interaction). tapChance: explicit mouse tap
// given an encounter.
const PATTERNS = [
  { id: "glance-5s", label: "5秒だけ眺める（毎日）", visits: d => true, quietChance: 0.10, tapChance: 0.1 },
  { id: "one-tap", label: "1タップで帰る（毎日）", visits: d => true, quietChance: 0.25, tapChance: 0.2 },
  { id: "play-30s", label: "30秒遊ぶ（毎日）", visits: d => true, quietChance: 0.60, tapChance: 0.5 },
  { id: "idle-3min", label: "3分放置（毎日）", visits: d => true, quietChance: 0.90, tapChance: 0.3 },
  { id: "twice-weekly", label: "週2回（30秒）", visits: d => [1, 4].includes(new Date(d * 86400000).getUTCDay()), quietChance: 0.60, tapChance: 0.5 },
  { id: "daily-30s", label: "毎日（30秒）", visits: d => true, quietChance: 0.60, tapChance: 0.5 },
  { id: "long-absence", label: "14日通って60日不在→再開（30秒）", visits: (d, i) => i < 14 || i >= 74, quietChance: 0.60, tapChance: 0.5 }
];

// Relaxed alternative if too few people reach familiarity: traces at 4
// visit days, familiarity at 7 visit days + 2 shown days, plan chance up.
function sceneVariant(variant, visitDays, day, shown) {
  if (variant === "standard") {
    return W.sceneFor({ visitDays, day, month: monthOf(day), shownMouseDays: shown });
  }
  const familiar = visitDays >= 7 && shown.length >= 2;
  const mousePlan = visitDays >= 7 && W.dayRandom(day, 201) < (familiar ? 0.65 : 0.45);
  return { ...W.sceneFor({ visitDays, day, month: monthOf(day), shownMouseDays: shown }),
           traces: visitDays >= 4, familiar, mousePlan };
}

function simulate(pattern, horizon, seed, variant = "standard") {
  const rng = W.seededRandom(seed);
  // Different users start on different calendar days; the deterministic
  // daily plan must not be identical across every simulated user.
  const startDay = START + (seed % 364);
  let visitDays = 0, shown = [], mouseSpeechDay = null;
  let firstChangeVisit = null, firstMouseVisit = null, firstSpeechVisit = null;
  let encounters = 0, quietDays = 0, detailDays = 0, visits = 0;
  const detailCounts = {};
  for (let i = 0; i < horizon; i++) {
    const day = startDay + i;
    if (!pattern.visits(day, i)) continue;
    visits++; visitDays++;
    const scene = sceneVariant(variant, visitDays, day, shown);
    if (firstChangeVisit === null && scene.stage !== "none") firstChangeVisit = visits;
    if (scene.detail) { detailDays++; detailCounts[scene.detail.id] = (detailCounts[scene.detail.id] || 0) + 1; }
    else quietDays++;
    if (scene.mousePlan && rng() < pattern.quietChance) {
      encounters++;
      if (firstMouseVisit === null) firstMouseVisit = visits;
      if (!shown.includes(day)) shown.push(day);
      const nowFamiliar = sceneVariant(variant, visitDays, day, shown).familiar;
      if (nowFamiliar && mouseSpeechDay !== day && rng() < pattern.tapChance && rng() < W.MOUSE_SPEECH_CHANCE) {
        mouseSpeechDay = day;
        if (firstSpeechVisit === null) firstSpeechVisit = visits;
      }
    }
  }
  const repeats = Object.values(detailCounts).reduce((n, c) => n + Math.max(0, c - 1), 0);
  return { visits, visitDays, firstChangeVisit, firstMouseVisit, firstSpeechVisit,
           encounters, quietDays, detailDays, repeats, familiar: sceneVariant(variant, visitDays, startDay + horizon, shown).familiar };
}

function aggregate(pattern, horizon, runs = 1000, variant = "standard") {
  const rows = [];
  for (let r = 0; r < runs; r++) rows.push(simulate(pattern, horizon, 1000003 + r * 7919, variant));
  const pct = (n) => Math.round(1000 * n / runs) / 10;
  const median = xs => xs.length ? xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)] : null;
  return {
    pattern: pattern.id, label: pattern.label, horizon, variant, runs,
    visitsMedian: median(rows.map(r => r.visits)),
    firstChangeVisitMedian: median(rows.map(r => r.firstChangeVisit).filter(x => x !== null)),
    neverMetMousePct: pct(rows.filter(r => r.firstMouseVisit === null).length),
    firstMouseVisitMedian: median(rows.map(r => r.firstMouseVisit).filter(x => x !== null)),
    neverSpokePct: pct(rows.filter(r => r.firstSpeechVisit === null).length),
    firstSpeechVisitMedian: median(rows.map(r => r.firstSpeechVisit).filter(x => x !== null)),
    familiarPct: pct(rows.filter(r => r.familiar).length),
    encountersMedian: median(rows.map(r => r.encounters)),
    quietDaySharePct: Math.round(1000 * rows.reduce((n, r) => n + r.quietDays, 0) /
      Math.max(1, rows.reduce((n, r) => n + r.visits, 0))) / 10,
    detailRepeatsMedian: median(rows.map(r => r.repeats))
  };
}

function report() {
  const rows = [];
  for (const horizon of [30, 90, 365]) {
    for (const pattern of PATTERNS) rows.push(aggregate(pattern, horizon));
  }
  const relaxed = [];
  for (const horizon of [30, 90, 365]) {
    for (const id of ["twice-weekly", "one-tap", "glance-5s"]) {
      relaxed.push(aggregate(PATTERNS.find(p => p.id === id), horizon, 1000, "relaxed"));
    }
  }
  return { generatedFrom: "evaluation/evolving-world/simulate.cjs", seedBase: 1000003,
           assumptions: "quietChance/tapChance are model assumptions, not user statistics",
           standard: rows, relaxed };
}

if (require.main === module) {
  const data = report();
  if (process.argv.includes("--json")) { console.log(JSON.stringify(data, null, 1)); }
  else {
    const head = "| 条件 | 期間 | 訪問数(中央) | 最初の変化(訪問目) | ねずみに会えない% | 初遭遇(訪問目) | 馴染み% | 初めて話す(訪問目) | 話さない% | 何も起きない日% | 演出反復(中央) |";
    console.log(head); console.log("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
    for (const r of data.standard) {
      console.log(`| ${r.label} | ${r.horizon}日 | ${r.visitsMedian} | ${r.firstChangeVisitMedian ?? "-"} | ${r.neverMetMousePct} | ${r.firstMouseVisitMedian ?? "-"} | ${r.familiarPct} | ${r.firstSpeechVisitMedian ?? "-"} | ${r.neverSpokePct} | ${r.quietDaySharePct} | ${r.detailRepeatsMedian} |`);
    }
    console.log("\n緩和案（痕跡4日・馴染み7日+2日実表示・出現率増）:");
    for (const r of data.relaxed) {
      console.log(`| ${r.label} | ${r.horizon}日 | 会えない ${r.neverMetMousePct}% | 馴染み ${r.familiarPct}% | 初めて話す ${r.firstSpeechVisitMedian ?? "-"}訪問目 | 話さない ${r.neverSpokePct}% |`);
    }
  }
}
module.exports = { PATTERNS, simulate, aggregate, report };
