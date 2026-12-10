const { test } = require("node:test");
const assert = require("node:assert/strict");
const { PHRASES, choosePhrase } = require("../cat.js");
test("initial selection reaches both ends", () => {
  assert.equal(choosePhrase(-1, () => 0).index, 0);
  assert.equal(choosePhrase(-1, () => .999999).index, PHRASES.length - 1);
});
test("all possible draws exclude the previous phrase", () => {
  for (let previous = 0; previous < PHRASES.length; previous++) {
    const seen = new Set();
    for (let i = 0; i < PHRASES.length - 1; i++) {
      const next = choosePhrase(previous, () => (i + .5) / (PHRASES.length - 1));
      assert.notEqual(next.index, previous);
      assert.equal(next.text, PHRASES[next.index]);
      seen.add(next.index);
    }
    assert.equal(seen.size, PHRASES.length - 1);
  }
});
test("phrases are unique and nonempty", () => {
  assert.equal(new Set(PHRASES).size, PHRASES.length);
  assert.ok(PHRASES.every(p => p.trim().length > 0));
});

const { EXTRA, GROUPS, CHAINS, compose, createSpeaker } = require("../cat.js");
test("compositional variants are at least ten thousand and exactly 24000 distinct", () => {
 const set = new Set();
 for (const g of GROUPS) for (const a of g.slots[0]) for (const b of g.slots[1]) for (const c of g.slots[2]) set.add(compose(g,[a,b,c]));
 assert.equal(set.size,24000);
});
test("all text variants and authored sequences total 24162", () => {
 const set = new Set([...PHRASES,...EXTRA,...CHAINS.flatMap(c=>c.lines)]);
 for (const g of GROUPS) for (const a of g.slots[0]) for (const b of g.slots[1]) for (const c of g.slots[2]) set.add(compose(g,[a,b,c]));
 assert.equal(set.size,24162);
});
test("literary continuation and fictional diary disclaimer are kept together", () => {
 const literary=createSpeaker(()=>.04);
 const expected=CHAINS[0].lines;
 for (const line of expected) assert.equal(literary.next(),line);
 const odd=createSpeaker(()=>0);
 assert.equal(odd.next(),"きみの日記、よんだよ。");
 assert.equal(odd.next(),"……うそ。ここからは読めない。");
});
test("50000 deterministic utterances have no immediate duplicates", () => {
 let seed=1987;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const speaker=createSpeaker(random);
 let last="";
 for(let i=0;i<50000;i++){const next=speaker.next();assert.notEqual(next,last);assert.ok(next.length);last=next;}
});
