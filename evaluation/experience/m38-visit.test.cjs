"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const {mixed,displayDuration}=require("./audit.cjs");
const {presenterTiming,scenario,compareExtraPolicies,noon}=require("./m38-visit.cjs");
test("M38 presenter types, then holds, then clears at typing+hold",()=>{
 const [normal,fish,reduced]=presenterTiming();
 assert.equal(normal.clearedAt,normal.formulaMs);
 assert.equal(normal.typingDoneAt,normal.clearedAt-normal.holdMs);
 assert.equal(fish.voice,"fish");assert.equal(fish.clearedAt,fish.holdMs);
 assert.equal(reduced.clearedAt,reduced.holdMs);
 assert.ok(displayDuration("今日の言葉は「木漏れ日」。","other")>displayDuration("鯵","other"));
});
test("M38 legacy timing stays near the M37 baseline; corrected timing differs",()=>{
 const legacy=mixed(2026,{legacy:true}),corrected=mixed(2026);
 // M37 baseline was 302/688. The shared speech gate now also allows a short cat
 // reply soon after speech and pauses less (docs/TOUCH_INVITATION.md): 335/655.
 assert.equal(legacy.spoken,335);assert.equal(legacy.silent,655);
 // 431/559 before dispersion adoption; the adopted extra choice changes
 // the sequence (more varied daily topics), giving 438/552; 550/440 after the
 // 2026-12-24 request for a more talkative cat.
 assert.equal(corrected.spoken,550);assert.equal(corrected.silent,440);
 assert.equal(corrected.spoken+corrected.silent,corrected.taps);
 assert.equal(corrected.overCap,0);assert.equal(corrected.duplicateDaily,0);
 assert.equal(corrected.missingWorld,0);
});
test("M38 visit scenarios keep daily ids unique and capped",()=>{
 for(const visits of [
  [{at:noon(2026,12,20),taps:1}],
  [{at:noon(2026,12,20),taps:30,interval:200,burst:true}],
  [{at:new Date(2026,11,20,23,58).getTime(),taps:12,interval:30000}],
  [{at:noon(2028,2,29),taps:5,interval:5500}]
 ]){
  const r=scenario("test",visits);
  assert.equal(r.summary.spoken+r.summary.silent,r.summary.taps);
  assert.equal(r.summary.visitsWithDuplicateDailyId,0);
  assert.ok(r.summary.dailyPerVisitMax<=7);
  for(const x of r.log)assert.ok(x.spoken?x.text&&x.displayEndsAt:x.silentReason);
 }
});
test("M38 adopted dispersion in production reduces word share without breaking caps",()=>{
 const c=compareExtraPolicies({interval:10000,limitDays:120});
 const cur=c.results.legacy,dis=c.results.production;
 assert.ok(cur.extraTotal>0&&dis.extraTotal>0);
 assert.ok(dis.wordShareOfExtras<cur.wordShareOfExtras);
 assert.equal(dis.visitsWithDuplicateDailyId,0);
 assert.ok(dis.dailyPerVisitMax<=7);
});
