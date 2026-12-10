"use strict";
const PHRASES = Object.freeze([
  "なんだ。","別に。","……。","床がある。","眠くないとは言っていない。",
  "今は特にない。","雲は誰のものでもない。","おなかすいた。","そこにいたの。",
  "今日は今日しかない。","明日もたぶん猫。","考え中。","何も考えていない。",
  "月は昼間にもいる。","急がなくても、時間は進む。","木曜日は少し四角い。",
  "ふむ。","紙のにおいは好きだ。","それは私に聞くことではない。",
  "猫に小判。小判より布団。","お茶でも飲めば。","天井って、ずっと天井だね。",
  "少し遠くにいる。","何か忘れた。","今日はここまででもいい。",
  "風が通った。","窓の向こうも世界だ。","寝るという仕事がある。",
  "名前はまだ考えていない。","ふにゃ。","まだいたの。","静かだね。",
  "それで？","今、何か言った？","明日のことは明日の猫に聞いて。",
  "足るを知る。おかわりはする。","世界にはまだ嗅いでいない匂いがある。"
]);
function choosePhrase(previous, random = Math.random) {
  const count = PHRASES.length;
  const index = previous >= 0 && previous < count
    ? (previous + 1 + Math.floor(random() * (count - 1))) % count
    : Math.floor(random() * count);
  return { index, text: PHRASES[index] };
}
if (typeof module !== "undefined") module.exports = { PHRASES, choosePhrase };
if (typeof document !== "undefined") {
  const cat = document.getElementById("cat");
  const speech = document.getElementById("speech");
  let previous = -1;
  let timer;
  cat.addEventListener("click", () => {
    const next = choosePhrase(previous);
    previous = next.index;
    speech.textContent = next.text;
    clearTimeout(timer);
    timer = setTimeout(() => { speech.textContent = ""; }, 5200);
  });
}
