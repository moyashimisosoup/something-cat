"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const {annual,short,mixed}=require("./audit.cjs");
test("M37 annual daily-topic balance across a common and leap year",()=>{
 for(const [year,days] of [[2026,365],[2028,366]]){
  const r=annual(year);assert.equal(r.days,days);assert.equal(r.missed,0);assert.equal(r.repeat,0);
  assert.ok(r.longest<=5);assert.ok(r.forms.elapsed<=days*.25);
  assert.ok(Object.keys(r.forms).length>=9);assert.ok(r.forms.waka>0); // candidate pool joins 2026-12-21
 }
});
test("M37 short visits retain a guaranteed first topic and bounded extra topics",()=>{
 const r=short();assert.equal(r.first,r.trials);assert.ok(r.hits>=600&&r.hits<=780); // 250-400 before 2026-12-24assert.ok(r.relationship>0);
});
test("M37 long visits, reload, high-frequency touches, rest and grounded recall",()=>{
 let after=0;
 for(const year of [2026,2028]){
  const r=mixed(year);assert.equal(r.visits,60);assert.equal(r.taps,990);assert.equal(r.spoken+r.silent,r.taps);
  assert.equal(r.overCap,0);assert.equal(r.duplicateDaily,0);assert.equal(r.duplicateRelationship,0);
  assert.ok(r.restStarts>0&&r.relationship>0&&r.worldShown>0&&r.silent>0&&r.spoken>0);
  assert.equal(r.missingWorld,0);after+=r.worldAfterthought;
 }
 assert.ok(after>0);
});
