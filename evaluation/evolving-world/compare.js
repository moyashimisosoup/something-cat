"use strict";
/* M40-M42 comparison page (isolated evaluation only).
   A current / B tree+shadow / C tree+familiar mouse /
   D stationary mouse / E other-cat layout mock.
   Decorations are aria-hidden; only the C/D mouse is a real button. */
(function () {
  const W = window.CAT_EVOLVING_WORLD;
  const $ = id => document.getElementById(id);
  const state = { days: 30, season: "winter", date: "2026-12-20", width: 390,
                  force: "", mouseSpeech: null, leafMoved: false, note: "" };

  const LEAF = { spring: "#a8c69a", summer: "#7fae72", autumn: "#d9a05b", winter: "#b9c0b4" };
  const SHADOW = { spring: "#e3ddcd", summer: "#ddd5bf", autumn: "#e0d3ba", winter: "#d8dce2" };

  function treeSvg(scene) {
    const leaf = LEAF[scene.season], shadow = SHADOW[scene.season];
    const detail = scene.detail ? detailSvg(scene.detail.id) : "";
    const ground = `<ellipse cx="60" cy="112" rx="46" ry="7" fill="${shadow}"/>`;
    let body = "";
    if (scene.stage === "sprout") {
      body = `<path d="M60 112 C60 104 60 100 60 96" stroke="#8a9a7b" stroke-width="2.5" fill="none"/>
        <ellipse cx="53" cy="94" rx="7" ry="4" fill="${leaf}" transform="rotate(-28 53 94)"/>
        <ellipse cx="67" cy="94" rx="7" ry="4" fill="${leaf}" transform="rotate(28 67 94)"/>`;
    } else if (scene.stage === "seedling") {
      body = `<path d="M60 112 C60 102 60 96 60 90" stroke="#8a9a7b" stroke-width="3" fill="none"/>
        <ellipse cx="49" cy="88" rx="10" ry="5.5" fill="${leaf}" transform="rotate(-30 49 88)"/>
        <ellipse cx="71" cy="88" rx="10" ry="5.5" fill="${leaf}" transform="rotate(30 71 88)"/>
        <ellipse cx="60" cy="80" rx="6" ry="8" fill="${leaf}"/>`;
    } else if (scene.stage === "twig") {
      body = `<path d="M60 112 L60 74 M60 90 L46 78 M60 84 L74 72 M60 74 L54 62" stroke="#9a8468" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <circle cx="46" cy="76" r="6" fill="${leaf}"/><circle cx="75" cy="70" r="6.5" fill="${leaf}"/>
        <circle cx="54" cy="59" r="5.5" fill="${leaf}"/>`;
    } else if (scene.stage === "young" || scene.stage === "tree") {
      const big = scene.stage === "tree";
      const r = big ? 30 : 21, cy = big ? 44 : 56;
      const bare = scene.season === "winter";
      body = `<path d="M60 112 L60 ${cy + 18} M60 ${cy + 26} L44 ${cy + 12} M60 ${cy + 22} L77 ${cy + 10}"
          stroke="#9a8468" stroke-width="${big ? 6.5 : 5}" fill="none" stroke-linecap="round"/>` +
        (bare
          ? `<circle cx="${60 - r * .62}" cy="${cy + 6}" r="${r * .62}" fill="${leaf}" opacity=".38"/>
             <circle cx="${60 + r * .62}" cy="${cy + 6}" r="${r * .62}" fill="${leaf}" opacity=".38"/>
             <circle cx="60" cy="${cy - r * .42}" r="${r * .78}" fill="${leaf}" opacity=".38"/>
             <path d="M44 ${cy + 12} L34 ${cy - 2} M77 ${cy + 10} L88 ${cy - 4} M60 ${cy + 18} L58 ${cy - 8}"
               stroke="#9a8468" stroke-width="3.4" fill="none" stroke-linecap="round"/><ellipse cx="36" cy="34" rx="6" ry="3.4" fill="#c8a86a" transform="rotate(-24 36 34)"/><ellipse cx="86" cy="30" rx="6" ry="3.4" fill="#b9c0b4" transform="rotate(20 86 30)"/>`
          : `<circle cx="${60 - r * .62}" cy="${cy + 6}" r="${r * .62}" fill="${leaf}"/>
             <circle cx="${60 + r * .62}" cy="${cy + 6}" r="${r * .62}" fill="${leaf}"/>
             <circle cx="60" cy="${cy - r * .42}" r="${r * .78}" fill="${leaf}"/>`);
    }
    const traces = scene.traces
      ? `<g class="detail" fill="#c9bda6"><ellipse cx="88" cy="110" rx="3" ry="1.6"/>
         <ellipse cx="96" cy="113" rx="3" ry="1.6"/><ellipse cx="104" cy="110" rx="3" ry="1.6"/></g>
         <path d="M30 114 a7 5 0 0 1 14 0 z" fill="#d8cdb8"/>`
      : "";
    return `<svg viewBox="0 0 96 120" aria-hidden="true" focusable="false"><g transform="translate(-24 0)">${ground}${body}${traces}${detail}</g></svg>`;
  }
  function detailSvg(id) {
    const items = {
      "fallen-leaf": `<ellipse class="detail leaf-move${state.leafMoved ? " moved" : ""}" cx="84" cy="111" rx="7" ry="3.4" fill="#d9a05b" transform="rotate(-18 84 111)"/>`,
      "fruit": `<circle class="detail" cx="76" cy="52" r="4.5" fill="#c96f5a"/>`,
      "acorn": `<ellipse class="detail" cx="82" cy="112" rx="3.4" ry="4.4" fill="#a97c50"/>`,
      "petal": `<ellipse class="detail" cx="86" cy="112" rx="5" ry="2.6" fill="#f2d7dd" transform="rotate(14 86 112)"/>`,
      "red-leaf": `<ellipse class="detail" cx="44" cy="48" rx="6" ry="3.4" fill="#c96f5a" transform="rotate(-24 44 48)"/>`,
      "last-leaf": `<ellipse class="detail" cx="88" cy="38" rx="5.4" ry="3" fill="#c8a86a" transform="rotate(20 88 38)"/>`,
      "frost": `<path class="detail" d="M28 115 h64" stroke="#eef1f4" stroke-width="3" stroke-linecap="round"/>`,
      "cicada-shell": `<ellipse class="detail" cx="64" cy="86" rx="3" ry="5" fill="#cbb59a"/>`,
      "bud": `<circle class="detail" cx="88" cy="40" r="3.2" fill="#a8c69a"/>`,
      "pale-light": `<circle class="detail" cx="86" cy="30" r="9" fill="#f6ecc8" opacity=".75"/>`
    };
    return items[id] || "";
  }
  function mouseSvg() {
    return `<svg viewBox="0 0 80 48" aria-hidden="true" focusable="false">
      <path d="M14 38 C4 40 2 32 8 28" stroke="#b6aa98" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="42" cy="32" rx="24" ry="13" fill="#c9beb0"/>
      <circle cx="64" cy="26" r="10" fill="#c9beb0"/>
      <circle cx="58" cy="17" r="5.5" fill="#c9beb0"/><circle cx="58" cy="17" r="2.6" fill="#e6d5d0"/>
      <circle cx="68" cy="25" r="1.8" fill="#514d45"/>
      <path d="M73 29 l6 1 M73 32 l6 3" stroke="#a99c88" stroke-width="1.2"/></svg>`;
  }
  function otherCatSvg() {
    // Layout mock only: distant abstract silhouette. No voice, no tap,
    // no name, no residency. Not a substitute for the original artwork.
    return `<svg viewBox="0 0 60 60" aria-hidden="true" focusable="false">
      <ellipse cx="30" cy="42" rx="17" ry="13" fill="#9b948a"/>
      <circle cx="30" cy="24" r="11" fill="#9b948a"/>
      <path d="M21 17 l-2-8 8 5 M39 17 l2-8-8 5" fill="#9b948a"/>
      <path d="M46 48 c8 0 10-8 6-13" stroke="#9b948a" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
  }

  function currentScene() {
    const [y, m, d] = state.date.split("-").map(Number);
    const c = W.civil(new Date(y, m - 1, d, 12).getTime());
    const shown = state.days >= 14 ? [c.day - 5, c.day - 2] : [];
    const scene = W.sceneFor({ visitDays: state.days, day: c.day, month: m, shownMouseDays: shown });
    scene.season = state.season; // comparison control overrides calendar season
    scene.detail = W.dailyDetail(c.day, state.season, scene.stage);
    if (state.force === "quiet") scene.detail = null;
    if (state.force === "detail" && !scene.detail) scene.detail = W.SEASON_SCENES[state.season][0];
    if (state.force === "mouse") scene.mousePlan = true;
    if (state.force === "traces") { scene.traces = true; scene.mousePlan = false; }
    return scene;
  }

  const VARIANTS = [
    { id: "A", title: "A 現行", note: "木なし。余白だけ。", tree: false, mouse: "none" },
    { id: "B", title: "B 木と影", note: "推奨の初回導入。静かな変化だけ。", tree: true, mouse: "none" },
    { id: "C", title: "C 木と馴染みのねずみ", note: "痕跡は残り、本人はときどき。タップで20%・一日1回だけ話す案。", tree: true, mouse: "familiar" },
    { id: "D", title: "D 静止常駐ねずみ", note: "常に見える案との比較。気が散るかを見る。", tree: true, mouse: "stationary" },
    { id: "E", title: "E 別猫の構図", note: "配置見本のみ。声・タップ・常駐・固有名なし。", tree: true, mouse: "none", otherCat: true }
  ];

  function render() {
    const scene = currentScene();
    const mouseVisible = state.force === "mouse" || scene.mousePlan;
    $("panels").innerHTML = VARIANTS.map(v => {
      const showMouse = v.mouse === "stationary" || (v.mouse === "familiar" && mouseVisible);
      return `<figure class="panel">
        <figcaption><strong>${v.title}</strong><small>${v.note}</small></figcaption>
        <div class="scene" data-variant="${v.id}" data-narrow="${state.width <= 340}"
             style="--scene-w:${state.width}px">
          <p class="bubble" aria-hidden="true">……今日も、ここ。</p>
          ${v.tree ? `<div class="deco" aria-hidden="true">${treeSvg(scene)}</div>` : ""}
          ${v.otherCat ? `<div class="other-cat" aria-hidden="true">${otherCatSvg()}</div>` : ""}
          <img class="cat" src="../../assets/cat.webp" alt="" draggable="false">
          ${showMouse ? `<button type="button" class="mouse-btn" data-mouse="${v.id}"
              aria-label="ねずみに触る（評価版）">${mouseSvg()}</button>` : ""}
          ${showMouse && state.mouseSpeech ? `<p class="mouse-speech" role="status">ねずみ：${state.mouseSpeech}</p>` : ""}
          <button type="button" class="lookup-mock">⌕ 調べる</button>
        </div></figure>`;
    }).join("");
    document.querySelectorAll("[data-mouse]").forEach(btn => {
      btn.addEventListener("click", () => {
        // Evaluation-only tap: familiar mouse speaks 20%, else leaf moves.
        // The cat bubble above is a static sample; in production the gate
        // (canPresentMouse / catSpeaking) forbids simultaneous speech.
        if (Math.random() < W.MOUSE_SPEECH_CHANCE) {
          state.mouseSpeech = W.MOUSE_LINES[Math.floor(Math.random() * W.MOUSE_LINES.length)];
          state.leafMoved = false;
        } else {
          state.mouseSpeech = null;
          state.leafMoved = !state.leafMoved;
        }
        render();
      });
    });
    $("scene-summary").textContent =
      `訪問${state.days}日 / ${scene.stageLabel} / ${{spring:"春",summer:"夏",autumn:"秋",winter:"冬"}[scene.season]}` +
      ` / 細部：${scene.detail ? scene.detail.label : "静かな日"}` +
      ` / 痕跡：${scene.traces ? "あり" : "なし"} / 馴染み：${scene.familiar ? "はい" : "まだ"}` +
      ` / ねずみ計画：${mouseVisible ? "今日は出る" : "今日は出ない"}` +
      (state.note ? ` / ${state.note}` : "");
  }

  // Controls
  const daysBox = $("days");
  for (const n of [1, 2, 4, 7, 14, 30, 90]) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = n + "日"; b.dataset.days = n;
    b.setAttribute("aria-pressed", String(n === state.days));
    b.addEventListener("click", () => {
      state.days = n; state.note = "";
      daysBox.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(+x.dataset.days === n)));
      render();
    });
    daysBox.appendChild(b);
  }
  $("season").addEventListener("change", e => { state.season = e.target.value; render(); });
  $("date").addEventListener("change", e => { state.date = e.target.value; render(); });
  $("width").addEventListener("change", e => { state.width = +e.target.value; render(); });
  $("force").addEventListener("change", e => { state.force = e.target.value; render(); });
  $("same-day").addEventListener("click", () => {
    const before = currentScene();
    render();
    const after = currentScene();
    state.note = (JSON.stringify(before.detail) === JSON.stringify(after.detail) &&
                  before.mousePlan === after.mousePlan)
      ? "同日再訪でも細部とねずみ計画は同じ（再抽選なし）" : "再抽選が発生しています";
    render();
  });
  $("long-absence").addEventListener("click", () => {
    const [y, m, d] = state.date.split("-").map(Number);
    const next = new Date(y, m - 1, d + 60, 12);
    state.date = next.toISOString().slice(0, 10);
    $("date").value = state.date;
    state.note = "60日不在でも木は残り、責める言葉はない。訪問日数は増えていない";
    render();
  });
  $("env-mouse").addEventListener("click", () => {
    const scene = currentScene();
    const rootMouseToday = scene.mousePlan || state.force === "mouse";
    const suppress = W.shouldSuppressEnvironmentMouse(
      { mousePresentedToday: rootMouseToday, mouseActive: rootMouseToday }, "mouse");
    $("env-result").textContent = suppress
      ? "根元のねずみが今日の分なので、environment側のねずみは抑止されます（二重に出ません）"
      : "今日は根元のねずみ計画がないため、environment側のねずみは通常どおり抽選できます";
  });

  // State demo on the evaluation key only.
  let demoDate = new Date(2026, 11, 20, 12);
  function demoWorld() {
    const storage = $("no-storage").checked
      ? { getItem() { throw new Error("denied"); }, setItem() { throw new Error("denied"); } }
      : window.localStorage;
    return W.createWorld({ storage });
  }
  function demoShow(result) {
    $("demo-out").textContent = JSON.stringify(
      { date: demoDate.toISOString().slice(0, 10), counted: result.counted, reason: result.reason,
        persistent: result.persistent, scene: result.scene,
        stored: demoWorld().snapshot() }, null, 1);
  }
  $("demo-visit").addEventListener("click", () =>
    demoShow(demoWorld().visit({ at: demoDate.getTime(), foreground: true, interacted: true })));
  $("demo-next").addEventListener("click", () => {
    demoDate = new Date(demoDate.getTime() + 86400000);
    demoShow(demoWorld().visit({ at: demoDate.getTime(), foreground: true, visibleSeconds: 5 }));
  });
  $("demo-reset").addEventListener("click", () => {
    try { window.localStorage.removeItem(W.EVAL_KEY); } catch {}
    demoDate = new Date(2026, 11, 20, 12);
    $("demo-out").textContent = "評価用キーを消しました（本番キーには触れていません）";
  });
  $("no-storage").addEventListener("change", () =>
    demoShow(demoWorld().visit({ at: demoDate.getTime(), foreground: true, interacted: true })));

  const q = new URLSearchParams(location.search);
  if (q.get("days")) { state.days = +q.get("days");
    daysBox.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(+x.dataset.days === state.days))); }
  if (q.get("season")) { state.season = q.get("season"); $("season").value = state.season; }
  if (q.get("width")) { state.width = +q.get("width"); $("width").value = String(state.width); }
  if (q.get("force")) { state.force = q.get("force"); $("force").value = state.force; }
  if (q.get("date")) { state.date = q.get("date"); $("date").value = state.date; }
  render();
})();
