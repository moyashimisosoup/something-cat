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
