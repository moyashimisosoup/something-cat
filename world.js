"use strict";
/*
 * Evolving world (production): a small tree that grows with distinct
 * visit days, seasonal details, a familiar mouse at its roots, and very
 * occasionally another cat passing far away. Owner decisions 2026-12-20:
 * tree/growth approved, mouse speech in, another cat needed.
 * Relaxed thresholds (traces from 4 visit days, familiar from 7 + shown
 * on 2 distinct days) per the M43 simulation: at the original 7/14 the
 * twice-weekly visitor almost never met the mouse within 90 days.
 * Own localStorage key; existing keys are never touched. Background
 * randomness is a dedicated deterministic stream derived from the civil
 * day, so it cannot disturb speech/mood randomness.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CAT_EVOLVING_WORLD = api;
})(typeof globalThis !== "undefined" ? globalThis : this, () => {
  const EVAL_KEY = "something-cat.evolving-world.eval.v1";
  const PROD_KEY = "something-cat.evolving-world.v1";
  const DAY = 86400000;
  // A stored last-counted day more than this far in the future is treated
  // as a clock error and rebased (see visit()), so a wrong future date
  // cannot stop growth forever.
  const FUTURE_REBASE_DAYS = 366;
  const MAX_EVENTS = 24;
  const MAX_SHOWN_DAYS = 62;

  // --- civil day: identical definition to daily-topic.js civil() -------
  const serial = (y, m, d) => Date.UTC(y, m - 1, d) / DAY;
  function civil(at) {
    const d = new Date(at);
    if (!Number.isFinite(d.getTime())) return null;
    const year = d.getFullYear(), month = d.getMonth() + 1, date = d.getDate();
    return { year, month, date, day: serial(year, month, date) };
  }
  function seasonOf(month) {
    return month >= 3 && month <= 5 ? "spring"
      : month >= 6 && month <= 8 ? "summer"
      : month >= 9 && month <= 11 ? "autumn" : "winter";
  }

  // --- dedicated deterministic background randomness --------------------
  function hash32(n) {
    n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
    n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
    return (n ^ (n >>> 16)) >>> 0;
  }
  // One independent stream per (day, salt). Same inputs, same draw, on any
  // device, without consuming any other random sequence.
  function dayRandom(day, salt) {
    return hash32(Math.imul(day | 0, 2654435761) ^ hash32(salt | 0)) / 4294967296;
  }
  function seededRandom(seed) {
    let s = seed >>> 0;
    return () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // --- tree growth -------------------------------------------------------
  // Visit days need not be consecutive. Day 1 is the current empty place.
  const STAGES = Object.freeze([
    { id: "none", minDays: 0, label: "今の余白" },
    { id: "sprout", minDays: 2, label: "芽" },
    { id: "seedling", minDays: 4, label: "双葉" },
    { id: "twig", minDays: 7, label: "小枝" },
    { id: "young", minDays: 14, label: "若木" },
    { id: "tree", minDays: 30, label: "小さな木" }
  ]);
  function stageFor(visitDays) {
    const n = Number.isFinite(visitDays) ? Math.max(0, Math.floor(visitDays)) : 0;
    let stage = STAGES[0];
    for (const s of STAGES) if (n >= s.minDays) stage = s;
    return stage;
  }

  // Seasonal details for a mature-enough tree. "quiet" is a real outcome:
  // many days nothing in particular happens, by design.
  const SEASON_SCENES = Object.freeze({
    spring: Object.freeze([
      { id: "petal", label: "花びらが一枚、根元に" },
      { id: "bud", label: "枝先に小さな芽" },
      { id: "pale-leaf", label: "若葉の色が少し明るい" },
      { id: "spring-shadow", label: "影がやわらかい" }
    ]),
    summer: Object.freeze([
      { id: "deep-leaf", label: "葉の緑が濃い" },
      { id: "pale-light", label: "葉のあいだから淡い光" },
      { id: "long-shadow", label: "影が長く伸びる" },
      { id: "cicada-shell", label: "幹に抜け殻が一つ" }
    ]),
    autumn: Object.freeze([
      { id: "fruit", label: "小さな実が一つ" },
      { id: "fallen-leaf", label: "木の下に落ち葉" },
      { id: "red-leaf", label: "一枚だけ赤い葉" },
      { id: "acorn", label: "根元にどんぐり" }
    ]),
    winter: Object.freeze([
      { id: "bare-twig", label: "枝先がすっきりしている" },
      { id: "last-leaf", label: "最後の一枚が残っている" },
      { id: "frost", label: "根元にうっすら霜" },
      { id: "winter-shadow", label: "影が青く長い" }
    ])
  });
  const QUIET_SHARE = 0.4;
  function dailyDetail(day, season, stageId) {
    if (stageId === "none") return null;
    if (dayRandom(day, 101) < QUIET_SHARE) return null; // a quiet day
    const pool = SEASON_SCENES[season] || SEASON_SCENES.spring;
    // Sprouts/seedlings only get ground-level details, not fruit or shells.
    const usable = (stageId === "sprout" || stageId === "seedling")
      ? pool.filter(x => ["petal", "pale-leaf", "fallen-leaf", "frost", "spring-shadow", "winter-shadow"].includes(x.id))
      : pool;
    if (!usable.length) return null;
    return usable[Math.floor(dayRandom(day, 102) * usable.length) % usable.length];
  }

  // --- mouse -------------------------------------------------------------
  const TRACE_FROM_DAYS = 4;       // footprints / hiding hole become visible
  const FAMILIAR_FROM_DAYS = 7;   // plus shown on 2 distinct days
  const FAMILIAR_SHOWN_DAYS = 2;
  const MOUSE_PLAN_CHANCE = Object.freeze({ familiar: 0.55, known: 0.35 });
  const MOUSE_SPEECH_CHANCE = 0.2;
  const OTHER_CAT_CHANCE = 0.08; // distant, brief, silent; no name/residency // on explicit tap only, once a day
  // Original short lines. Speaker is the
  // mouse; these never enter the cat's speech counts, memory or lookup.
  const MOUSE_LINES = Object.freeze([
    "……留守です。", "ここ、日陰。", "しー。", "根っこ、あったかい。",
    "葉っぱ、もらった。", "猫さん、今日もいる。", "通り道、ここ。",
    "……見てただけ。", "実はまだ、青い。", "影が動いた。",
    "小さくて、すみません。", "穴の中、静か。", "風、つよいね。",
    "……おじゃま。", "明日も、たぶん。", "足音、覚えた。"
  ]);
  // Candidate cat recollection, only after the leaf was actually shown on
  // this device and the mouse later appeared beside it. Never fabricate.
  const CAT_RECOLLECTION = Object.freeze({
    id: "mouse-path", text: "そこ、通り道だったのか。",
    requires: "fallen-leaf shown on an earlier day, then mouse presented"
  });

  // M42 candidate lines for the existing 8 environment kinds. Appearance
  // and touch lines already exist in environment.js; these add one
  // depart-after, one dream and one seasonal line each (24 total).
  // A second variant of each (another 24) and full 96 are deliberately
  // held back rather than mass-produced; see README.
  const CREATURE_LINES = Object.freeze({
    mouse: { depart: "足跡だけ残していった。", dream: "……根っこの下……。", season: "寒い日は、穴の奥かな。" },
    butterfly: { depart: "風の向きが変わったね。", dream: "……花の上……。", season: "春の蝶は、急がない。" },
    leaf: { depart: "かさかさ、遠くで止まった。", dream: "……木の下……。", season: "秋の葉は、音がする。" },
    light: { depart: "目を閉じたら、もうない。", dream: "……まぶしい……。", season: "夏の光は、強すぎる。" },
    yarn: { depart: "丸いまま、隅で休んでる。", dream: "……ほどけないで……。", season: "冬は毛糸が似合うね。" },
    fish: { depart: "お腹の音だけ残った。", dream: "……川の音……。", season: "秋の魚は、脂がのるらしい。" },
    moth: { depart: "夜のほうへ帰っていった。", dream: "……月明かり……。", season: "夏の夜は、にぎやかだね。" },
    feather: { depart: "落ちる場所を選んでいたみたい。", dream: "……空の途中……。", season: "渡りの季節かな。" }
  });

  // Priority gate: the evolving world always yields. Read-only context is
  // supplied by the caller; worldIsQuiet() alone cannot see speech chains,
  // pending commands or rest, so those are explicit inputs here.
  function canPresentMouse(ctx = {}) {
    const reasons = [];
    if (ctx.hidden) reasons.push("hidden");
    if (ctx.panelOpen) reasons.push("panel-open");
    if (ctx.inputFocused) reasons.push("input-focused");
    if (ctx.catSpeaking) reasons.push("cat-speaking");
    if (ctx.chainPending) reasons.push("chain-pending");
    if (ctx.commandPending) reasons.push("command-pending");
    if (ctx.resting) reasons.push("resting");
    if (ctx.environmentActive) reasons.push("environment-active"); // never two creatures
    if (ctx.environmentMouseActive) reasons.push("environment-mouse-active");
    if (Number.isFinite(ctx.msSinceInteraction) && ctx.msSinceInteraction < 15000) reasons.push("recent-interaction");
    return { ok: reasons.length === 0, reasons };
  }
  // Integration rule for production (design only, proven in evaluation):
  // while the root mouse is planned/presented today, environment.js must
  // not spawn its own mouse. Other kinds are unaffected.
  function shouldSuppressEnvironmentMouse(scene, kind) {
    return kind === "mouse" && !!(scene && (scene.mousePresentedToday || scene.mouseActive));
  }

  // Pure scene for a given accumulated state and civil day. Used by the
  // comparison page and the simulation; identical inputs, identical scene.
  function sceneFor({ visitDays = 0, day, month, shownMouseDays = [], mouseSpeechDay = null } = {}) {
    const c = Number.isSafeInteger(day) ? { day, month: month || 1 } : null;
    const stage = stageFor(visitDays);
    const season = seasonOf(c ? c.month : 1);
    const shown = [...new Set(shownMouseDays.filter(Number.isSafeInteger))];
    const traces = visitDays >= TRACE_FROM_DAYS;
    const familiar = visitDays >= FAMILIAR_FROM_DAYS && shown.length >= FAMILIAR_SHOWN_DAYS;
    let mousePlan = false;
    if (c && visitDays >= FAMILIAR_FROM_DAYS) {
      const chance = familiar ? MOUSE_PLAN_CHANCE.familiar : MOUSE_PLAN_CHANCE.known;
      mousePlan = dayRandom(c.day, 201) < chance;
    }
    return {
      visitDays, stage: stage.id, stageLabel: stage.label, season,
      detail: c ? dailyDetail(c.day, season, stage.id) : null,
      traces, familiar, mousePlan,
      mousePresentedToday: c ? shown.includes(c.day) : false,
      mouseSpeechUsedToday: c ? mouseSpeechDay === c.day : false,
      otherCatPlan: !!(c && visitDays >= 14 && dayRandom(c.day, 401) < OTHER_CAT_CHANCE),
      shownMouseDayCount: shown.length
    };
  }

  // --- persistent evaluation state ---------------------------------------
  function emptyState() {
    return { version: 1, lastCountedDay: null, visitDays: 0, shownMouseDays: [], mouseSpeechDay: null, events: [], daily: null };
  }
  function cleanState(v) {
    if (!v || v.version !== 1) return null;
    const s = emptyState();
    if (Number.isSafeInteger(v.lastCountedDay)) s.lastCountedDay = v.lastCountedDay;
    if (Number.isSafeInteger(v.visitDays) && v.visitDays >= 0) s.visitDays = Math.min(v.visitDays, 100000);
    if (Array.isArray(v.shownMouseDays)) {
      s.shownMouseDays = [...new Set(v.shownMouseDays.filter(Number.isSafeInteger))].sort((a, b) => a - b).slice(-MAX_SHOWN_DAYS);
    }
    if (Number.isSafeInteger(v.mouseSpeechDay)) s.mouseSpeechDay = v.mouseSpeechDay;
    if (Array.isArray(v.events)) {
      s.events = v.events.filter(e => e && Number.isSafeInteger(e.day) && typeof e.id === "string")
        .slice(-MAX_EVENTS).map(e => ({ day: e.day, id: e.id }));
    }
    if (v.daily && Number.isSafeInteger(v.daily.day)) {
      s.daily = { day: v.daily.day, detailId: typeof v.daily.detailId === "string" ? v.daily.detailId : null,
                  mousePlan: v.daily.mousePlan === true };
    }
    return s;
  }
  // Merge two states (multi-tab): counts never go backwards, shown days
  // and events union, the newest daily plan wins.
  function mergeStates(a, b) {
    if (!a) return b; if (!b) return a;
    const s = emptyState();
    s.visitDays = Math.max(a.visitDays, b.visitDays);
    s.lastCountedDay = a.lastCountedDay === null ? b.lastCountedDay
      : b.lastCountedDay === null ? a.lastCountedDay
      : Math.max(a.lastCountedDay, b.lastCountedDay);
    s.shownMouseDays = [...new Set([...a.shownMouseDays, ...b.shownMouseDays])].sort((x, y) => x - y).slice(-MAX_SHOWN_DAYS);
    s.mouseSpeechDay = a.mouseSpeechDay === null ? b.mouseSpeechDay
      : b.mouseSpeechDay === null ? a.mouseSpeechDay
      : Math.max(a.mouseSpeechDay, b.mouseSpeechDay);
    const seen = new Set();
    s.events = [...a.events, ...b.events].filter(e => {
      const k = e.day + ":" + e.id; if (seen.has(k)) return false; seen.add(k); return true;
    }).sort((x, y) => x.day - y.day).slice(-MAX_EVENTS);
    s.daily = !a.daily ? b.daily : !b.daily ? a.daily : (b.daily.day >= a.daily.day ? b.daily : a.daily);
    return s;
  }

  function createWorld({ storage = null, clock = Date.now, key = PROD_KEY } = {}) {
    let state = emptyState();
    let persistent = !!storage;
    function readStored() {
      try {
        const raw = storage ? storage.getItem(key) : null;
        return raw ? cleanState(JSON.parse(raw)) : null;
      } catch { persistent = false; return null; }
    }
    function refresh() {
      const stored = readStored();
      if (stored) state = mergeStates(state, stored);
      return state;
    }
    function save() {
      if (!storage) { persistent = false; return false; }
      try { storage.setItem(key, JSON.stringify(state)); return true; }
      catch { persistent = false; return false; }
    }
    refresh();

    // A qualifying visit: foreground, and either a deliberate interaction
    // or at least 5 seconds of continuous foreground viewing. Load-only,
    // hidden and prefetch visits never count. At most one count per civil
    // day; the day's detail/mouse plan are fixed at first count and are
    // never redrawn on same-day revisits.
    function visit({ at = clock(), foreground = true, visibleSeconds = 0, interacted = false } = {}) {
      refresh();
      const c = civil(at);
      if (!c) return { counted: false, reason: "invalid-clock", scene: null, persistent };
      const qualifying = foreground === true && (interacted === true || visibleSeconds >= 5);
      let counted = false, reason = null;
      if (!qualifying) {
        reason = foreground ? "too-brief" : "not-foreground";
      } else if (state.lastCountedDay === c.day) {
        reason = "already-counted-today";
      } else if (state.lastCountedDay !== null && c.day < state.lastCountedDay) {
        if (state.lastCountedDay - c.day > FUTURE_REBASE_DAYS) {
          // Stored day is implausibly far in the future: rebase without
          // granting a visit day, so growth can resume from today.
          state.lastCountedDay = c.day;
          state.daily = null;
          reason = "future-date-rebased";
          save();
        } else {
          reason = "clock-rollback"; // never farm days by rewinding
        }
      } else {
        state.visitDays += 1;
        state.lastCountedDay = c.day;
        counted = true;
        const scene = sceneFor({ visitDays: state.visitDays, day: c.day, month: c.month,
                                 shownMouseDays: state.shownMouseDays, mouseSpeechDay: state.mouseSpeechDay });
        state.daily = { day: c.day, detailId: scene.detail ? scene.detail.id : null, mousePlan: scene.mousePlan };
        if (scene.detail) {
          state.events = [...state.events, { day: c.day, id: scene.detail.id }].slice(-MAX_EVENTS);
        }
        save();
      }
      const scene = sceneFor({ visitDays: state.visitDays, day: c.day, month: c.month,
                               shownMouseDays: state.shownMouseDays, mouseSpeechDay: state.mouseSpeechDay });
      // Same-day revisits keep the stored plan even if inputs changed.
      if (state.daily && state.daily.day === c.day) {
        scene.mousePlan = state.daily.mousePlan;
        scene.detail = state.daily.detailId
          ? (Object.values(SEASON_SCENES).flat().find(x => x.id === state.daily.detailId) || null)
          : null;
      }
      return { counted, reason, day: c.day, scene, persistent };
    }

    // Call only after the mouse was actually inserted and visible in a
    // quiet scene. Cancelled, off-screen, behind-panel or hidden
    // appearances must not be recorded.
    function recordMousePresented({ at = clock(), visible = false, context = {} } = {}) {
      refresh();
      const c = civil(at);
      if (!c || visible !== true) return { recorded: false, reason: "not-visible" };
      const gate = canPresentMouse(context);
      if (!gate.ok) return { recorded: false, reason: gate.reasons[0], reasons: gate.reasons };
      if (!state.shownMouseDays.includes(c.day)) {
        state.shownMouseDays = [...state.shownMouseDays, c.day].sort((a, b) => a - b).slice(-MAX_SHOWN_DAYS);
        save();
      }
      return { recorded: true, shownMouseDayCount: state.shownMouseDays.length };
    }

    // Explicit tap on the familiar mouse. 20% speak,
    // at most once a day, never while the cat is speaking. Otherwise the
    // silent variant: a leaf moves a little.
    function tapMouse({ at = clock(), random = Math.random, catSpeaking = false } = {}) {
      refresh();
      const c = civil(at);
      if (!c) return { action: "none", reason: "invalid-clock" };
      const scene = sceneFor({ visitDays: state.visitDays, day: c.day, month: c.month,
                               shownMouseDays: state.shownMouseDays, mouseSpeechDay: state.mouseSpeechDay });
      if (!scene.familiar) return { action: "leaf", reason: "not-familiar-yet" };
      if (catSpeaking) return { action: "leaf", reason: "cat-speaking" };
      if (state.mouseSpeechDay === c.day) return { action: "leaf", reason: "already-spoke-today" };
      const draw = random();
      if (!Number.isFinite(draw) || draw >= MOUSE_SPEECH_CHANCE) return { action: "leaf", reason: "silent-draw" };
      state.mouseSpeechDay = c.day;
      save();
      const line = MOUSE_LINES[Math.floor(dayRandom(c.day, 301) * MOUSE_LINES.length) % MOUSE_LINES.length];
      return { action: "speak", speaker: "mouse", text: line };
    }

    return {
      visit, recordMousePresented, tapMouse,
      snapshot: () => JSON.parse(JSON.stringify(state)),
      isPersistent: () => persistent
    };
  }

  return Object.freeze({
    EVAL_KEY, PROD_KEY, OTHER_CAT_CHANCE, STAGES, SEASON_SCENES, MOUSE_LINES, CREATURE_LINES, CAT_RECOLLECTION,
    TRACE_FROM_DAYS, FAMILIAR_FROM_DAYS, FAMILIAR_SHOWN_DAYS, MOUSE_PLAN_CHANCE,
    MOUSE_SPEECH_CHANCE, QUIET_SHARE, FUTURE_REBASE_DAYS,
    civil, seasonOf, dayRandom, seededRandom, stageFor, dailyDetail,
    sceneFor, canPresentMouse, shouldSuppressEnvironmentMouse,
    cleanState, mergeStates, createWorld
  });
});

/* Production DOM layer. Decorations are aria-hidden and pointer-events
   none; only the root mouse is a real button. No constant animation.
   The other cat is the original artwork shown small and far away as a
   pale silhouette (CSS filter only; the image itself is unmodified),
   silent, not tappable, with no name or residency. */
if (typeof document !== "undefined" && typeof window !== "undefined") {
  const W = window.CAT_EVOLVING_WORLD;
  const LEAF = { spring: "#a8c69a", summer: "#7fae72", autumn: "#d9a05b", winter: "#b9c0b4" };
  const SHADOW = { spring: "#e3ddcd", summer: "#ddd5bf", autumn: "#e0d3ba", winter: "#d8dce2" };
  let storage = null; try { storage = window.localStorage; } catch {}
  const world = W.createWorld({ storage });
  let scene = null, mouseNode = null, mouseTimer = null, leafMoved = false;

  function detailSvg(id) {
    const items = {
      "fallen-leaf": `<ellipse class="world-leaf${leafMoved ? " moved" : ""}" cx="84" cy="111" rx="7" ry="3.4" fill="#d9a05b" transform="rotate(-18 84 111)"/>`,
      "fruit": `<circle cx="76" cy="52" r="4.5" fill="#c96f5a"/>`,
      "acorn": `<ellipse cx="82" cy="112" rx="3.4" ry="4.4" fill="#a97c50"/>`,
      "petal": `<ellipse cx="86" cy="112" rx="5" ry="2.6" fill="#f2d7dd" transform="rotate(14 86 112)"/>`,
      "red-leaf": `<ellipse cx="44" cy="48" rx="6" ry="3.4" fill="#c96f5a" transform="rotate(-24 44 48)"/>`,
      "last-leaf": `<ellipse cx="88" cy="38" rx="5.4" ry="3" fill="#c8a86a" transform="rotate(20 88 38)"/>`,
      "frost": `<path d="M28 115 h64" stroke="#eef1f4" stroke-width="3" stroke-linecap="round"/>`,
      "cicada-shell": `<ellipse cx="64" cy="86" rx="3" ry="5" fill="#cbb59a"/>`,
      "bud": `<circle cx="88" cy="40" r="3.2" fill="#a8c69a"/>`,
      "pale-light": `<circle cx="86" cy="30" r="9" fill="#f6ecc8" opacity=".75"/>`
    };
    return items[id] || "";
  }
  function treeSvg(sc) {
    const leaf = LEAF[sc.season], shadow = SHADOW[sc.season];
    const detail = sc.detail ? detailSvg(sc.detail.id) : "";
    const ground = `<ellipse cx="60" cy="112" rx="46" ry="7" fill="${shadow}"/>`;
    let body = "";
    if (sc.stage === "sprout") {
      body = `<path d="M60 112 C60 104 60 100 60 96" stroke="#8a9a7b" stroke-width="2.5" fill="none"/>
        <ellipse cx="53" cy="94" rx="7" ry="4" fill="${leaf}" transform="rotate(-28 53 94)"/>
        <ellipse cx="67" cy="94" rx="7" ry="4" fill="${leaf}" transform="rotate(28 67 94)"/>`;
    } else if (sc.stage === "seedling") {
      body = `<path d="M60 112 C60 102 60 96 60 90" stroke="#8a9a7b" stroke-width="3" fill="none"/>
        <ellipse cx="49" cy="88" rx="10" ry="5.5" fill="${leaf}" transform="rotate(-30 49 88)"/>
        <ellipse cx="71" cy="88" rx="10" ry="5.5" fill="${leaf}" transform="rotate(30 71 88)"/>
        <ellipse cx="60" cy="80" rx="6" ry="8" fill="${leaf}"/>`;
    } else if (sc.stage === "twig") {
      body = `<path d="M60 112 L60 74 M60 90 L46 78 M60 84 L74 72 M60 74 L54 62" stroke="#9a8468" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <circle cx="46" cy="76" r="6" fill="${leaf}"/><circle cx="75" cy="70" r="6.5" fill="${leaf}"/>
        <circle cx="54" cy="59" r="5.5" fill="${leaf}"/>`;
    } else if (sc.stage === "young" || sc.stage === "tree") {
      const big = sc.stage === "tree", r = big ? 30 : 21, cy = big ? 44 : 56;
      const bare = sc.season === "winter", op = bare ? ` opacity=".38"` : "";
      body = `<path d="M60 112 L60 ${cy + 18} M60 ${cy + 26} L44 ${cy + 12} M60 ${cy + 22} L77 ${cy + 10}"
          stroke="#9a8468" stroke-width="${big ? 6.5 : 5}" fill="none" stroke-linecap="round"/>
        <circle cx="${60 - r * .62}" cy="${cy + 6}" r="${r * .62}" fill="${leaf}"${op}/>
        <circle cx="${60 + r * .62}" cy="${cy + 6}" r="${r * .62}" fill="${leaf}"${op}/>
        <circle cx="60" cy="${cy - r * .42}" r="${r * .78}" fill="${leaf}"${op}/>` +
        (bare ? `<path d="M44 ${cy + 12} L34 ${cy - 2} M77 ${cy + 10} L88 ${cy - 4} M60 ${cy + 18} L58 ${cy - 8}"
               stroke="#9a8468" stroke-width="3.4" fill="none" stroke-linecap="round"/>` : "");
    }
    const traces = sc.traces
      ? `<g fill="#c9bda6"><ellipse cx="88" cy="110" rx="3" ry="1.6"/>
         <ellipse cx="96" cy="113" rx="3" ry="1.6"/><ellipse cx="104" cy="110" rx="3" ry="1.6"/></g>
         <path d="M30 114 a7 5 0 0 1 14 0 z" fill="#d8cdb8"/>` : "";
    return `<svg viewBox="0 0 96 120" aria-hidden="true" focusable="false"><g transform="translate(-24 0)">${ground}${body}${traces}${detail}</g></svg>`;
  }
  const MOUSE_SVG = `<svg viewBox="0 0 80 48" aria-hidden="true" focusable="false">
      <path d="M14 38 C4 40 2 32 8 28" stroke="#b6aa98" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="42" cy="32" rx="24" ry="13" fill="#c9beb0"/>
      <circle cx="64" cy="26" r="10" fill="#c9beb0"/>
      <circle cx="58" cy="17" r="5.5" fill="#c9beb0"/><circle cx="58" cy="17" r="2.6" fill="#e6d5d0"/>
      <circle cx="68" cy="25" r="1.8" fill="#514d45"/>
      <path d="M73 29 l6 1 M73 32 l6 3" stroke="#a99c88" stroke-width="1.2"/></svg>`;

  const layer = document.createElement("div");
  layer.className = "world-layer"; layer.setAttribute("aria-hidden", "true");
  const treeNode = document.createElement("div");
  treeNode.className = "world-tree";
  const otherCat = document.createElement("img");
  otherCat.className = "world-other-cat"; otherCat.src = "assets/cat.webp";
  otherCat.alt = ""; otherCat.draggable = false; otherCat.hidden = true;
  const mouseLive = document.createElement("p");
  mouseLive.className = "speech-live"; mouseLive.setAttribute("role", "status");
  mouseLive.setAttribute("aria-live", "polite"); mouseLive.setAttribute("aria-atomic", "true");
  layer.append(treeNode, otherCat);
  document.body.append(layer, mouseLive);

  function context() {
    const fn = window.CAT_WORLD_CONTEXT;
    const base = typeof fn === "function" ? fn() : {};
    return { hidden: document.hidden, ...base };
  }
  function render() {
    if (!scene) return;
    treeNode.innerHTML = scene.stage === "none" ? "" : treeSvg(scene);
    treeNode.hidden = scene.stage === "none";
    otherCat.hidden = !scene.otherCatPlan;
  }
  function refreshVisit(opts) {
    const r = world.visit(opts);
    if (r.scene) { scene = r.scene; render(); maybeMouse(); }
    return r;
  }
  function hideMouse() {
    if (mouseTimer) clearTimeout(mouseTimer);
    mouseTimer = null;
    if (mouseNode) { const f = document.activeElement === mouseNode; mouseNode.remove(); mouseNode = null;
      if (f) document.getElementById("cat")?.focus({ preventScroll: true }); }
  }
  function maybeMouse() {
    if (!scene || mouseNode || !scene.mousePlan || scene.mousePresentedToday) return;
    if (typeof window.CAT_WORLD_CONTEXT !== "function") return; // cat.js not ready yet; retry later
    const ctx = context();
    if (!W.canPresentMouse(ctx).ok) return;
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "world-mouse";
    btn.setAttribute("aria-label", "ねずみに触る");
    btn.innerHTML = MOUSE_SVG;
    const bubble = document.createElement("span");
    bubble.className = "world-mouse-speech"; bubble.hidden = true;
    btn.appendChild(bubble);
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const catSpeaking = !!context().catSpeaking;
      const r = world.tapMouse({ catSpeaking });
      if (r.action === "speak") {
        bubble.textContent = r.text; bubble.hidden = false;
        mouseLive.textContent = "ねずみ：" + r.text;
        setTimeout(() => { bubble.hidden = true; }, 4200);
      } else {
        leafMoved = !leafMoved; render();
      }
    });
    document.body.appendChild(btn);
    mouseNode = btn;
    // Record only now that it is actually inserted and visible in a
    // quiet scene; then it sits at the roots for a while.
    const rec = world.recordMousePresented({ visible: !document.hidden, context: ctx });
    if (!rec.recorded) { hideMouse(); return; }
    scene = { ...scene, mousePresentedToday: true };
    mouseTimer = setTimeout(hideMouse, 90000);
  }

  // Visit counting: deliberate interaction, or 5s continuous foreground.
  let visibleSince = document.hidden ? null : performance.now();
  function checkVisible() {
    if (visibleSince !== null && performance.now() - visibleSince >= 5000)
      refreshVisit({ foreground: true, visibleSeconds: 5 });
  }
  const visTimer = setInterval(checkVisible, 1000);
  document.addEventListener("visibilitychange", () => {
    visibleSince = document.hidden ? null : performance.now();
    if (document.hidden) hideMouse();
  });
  for (const ev of ["pointerdown", "keydown"]) {
    document.addEventListener(ev, () => refreshVisit({ foreground: !document.hidden, interacted: true }), { capture: true, passive: true });
  }
  // Quiet-moment retries for the mouse plan; yields via canPresentMouse.
  setInterval(() => { if (scene && !scene.mousePresentedToday) maybeMouse(); }, 20000);
  // Initial scene without counting (load-only never counts).
  refreshVisit({ foreground: !document.hidden, visibleSeconds: 0 });
  window.CAT_EVOLVING_WORLD_PROD = Object.freeze({
    shouldSuppressEnvironmentMouse: kind =>
      W.shouldSuppressEnvironmentMouse(scene, kind),
    scene: () => scene, _world: world, _visTimer: visTimer
  });
}
