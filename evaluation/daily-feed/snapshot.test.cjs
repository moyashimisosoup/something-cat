"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {accept,choose,instant,jstDay,MAX_BYTES,MAX_ITEMS}=require("./snapshot.cjs");
const now=Date.parse("2026-12-16T09:00:00Z");
const news={id:"test-news",topicId:"test-science",category:"news",source:"jaxa",sourceUrl:"https://www.jaxa.jp/press/test-fixture",publishedAt:"2026-12-16T00:00:00Z",eventAt:"2026-12-15T23:00:00Z",validUntil:"2026-12-17T00:00:00Z",quality:"reviewed",scope:"science_culture",text:"これは架空の検証用発表です。"};
const weather={id:"test-weather",topicId:"test-heat",category:"weather",source:"jma",sourceUrl:"https://www.data.jma.go.jp/test-fixture",observedAt:"2026-12-16T06:00:00Z",observationDay:"2026-12-16",validUntil:"2026-12-16T14:00:00Z",quality:"reviewed",scope:"jma_national_reporting_stations",metric:"daily_max_temperature",unit:"C",complete:true,observationQuality:"normal",value:22.3,stations:["架空観測点A","架空観測点B"]};
const snap=(items=[news,weather],extra={})=>JSON.stringify({schemaVersion:1,generatedAt:"2026-12-16T08:00:00Z",items,...extra});
test("M26c accepts reviewed synthetic facts with explicit publication and observation times",()=>{
 const [n,w]=accept(snap(),now);assert.equal(n.text,"12月16日（日本時間）、JAXAが発表。これは架空の検証用発表です。");assert.equal(n.eventAt,news.eventAt);
 assert.equal(w.text,"今日15:00時点（日本時間）、気象庁の集計対象観測点で最高気温は架空観測点A、架空観測点Bの22.3℃（同率）。");assert.equal(w.observationDay,"2026-12-16");
});
test("M26c rejects malformed oversized and wrong-version snapshots",()=>{
 for(const raw of [null,{}, "", "{", "[]", snap([],{schemaVersion:2}),snap(Array(MAX_ITEMS+1).fill(news)), " ".repeat(MAX_BYTES+1),snap([],{generatedAt:"2026-12-16T09:01:00Z"}),snap([],{generatedAt:"2026-12-14T09:00:00Z"})])assert.deepEqual(accept(raw,now),[]);
 assert.deepEqual(accept(snap(),NaN),[]);
});
test("M26c strict UTC timestamps and JST day boundary",()=>{
 for(const t of ["2026-02-30T00:00:00Z","2026-12-16","2026-12-16T00:00:00+09:00","2026-12-16T24:00:00Z"])assert.ok(Number.isNaN(instant(t)));
 assert.equal(jstDay(Date.parse("2026-12-15T15:00:00Z")),"2026-12-16");
 const afterMidnight=Date.parse("2026-12-16T15:01:00Z");
 assert.deepEqual(accept(snap([{...weather,validUntil:"2026-12-16T17:00:00Z"}]),afterMidnight),[]);
});
test("M26c stale, unreviewed and future news is rejected",()=>{
 for(const patch of [{quality:"candidate"},{publishedAt:"2026-12-16T08:01:00Z"},{publishedAt:"2026-12-14T09:00:00Z",eventAt:undefined},{validUntil:"2026-12-16T09:00:00Z"},{validUntil:"2026-12-19T00:00:00Z"},{eventAt:"2026-12-17T00:00:00Z"},{scope:"politics"},{category:"weather"}])assert.deepEqual(accept(snap([{...news,...patch}]),now),[]);
});
test("M26c bad source URL, markup, unapproved host and invalid ids are rejected",()=>{
 for(const patch of [{source:"unknown"},{sourceUrl:"http://www.jaxa.jp/"},{sourceUrl:"https://www.jaxa.jp.evil.example/"},{sourceUrl:"https://evil.example@www.jaxa.jp/"},{sourceUrl:"https://www.jaxa.jp:444/"},{text:"<script>bad</script>"},{text:"\u202eabc"},{text:"a".repeat(141)},{id:"../bad"},{topicId:""}])assert.deepEqual(accept(snap([{...news,...patch}]),now),[]);
});
test("M26c no stale or incomplete observations, missing stations or invalid units",()=>{
 for(const patch of [{observedAt:"2026-12-16T09:10:00Z"},{observationDay:"2026-12-15"},{complete:false},{observationQuality:"provisional"},{value:null},{value:100},{value:20.123},{unit:"F"},{metric:"daily_min_temperature"},{stations:[]},{stations:["A","A"]},{stations:["<b>A</b>"]},{validUntil:"2026-12-17T00:00:00Z"},{scope:"whole_world"}])assert.deepEqual(accept(snap([{...weather,...patch}]),now),[]);
});
test("M26c suppresses repeated topic or id and falls back without waiting",()=>{
 const raw=snap([news,{...news,id:"duplicate"}, {...news,topicId:"other"},weather]);
 assert.equal(accept(raw,now).length,2);
 const fallback=()=>({text:"暦の話"});
 assert.equal(choose(raw,now,{recent:[news.topicId],random:()=>0,fallback}).id,weather.id);
 assert.deepEqual(choose(raw,now,{recent:[news.topicId,weather.topicId],fallback}),fallback());
 assert.deepEqual(choose("broken",now,{fallback}),fallback());
 assert.deepEqual(choose(raw,now,{random:()=>1,fallback}),fallback());
});

test("M35 withdrawal takes precedence over a matching reviewed item",()=>{
 assert.deepEqual(accept(snap([news],{revokedTopicIds:[news.topicId]}),now),[]);
 for(const revokedTopicIds of ["bad",["bad","bad"],["../bad"]])assert.deepEqual(accept(snap([news],{revokedTopicIds}),now),[]);
});
const {createReader}=require("./reader.cjs");
test("M35 reader never blocks selection and clears upon failed or delayed refresh",async()=>{
 let current=now;const r=createReader({clock:()=>current,timeoutMs:15}),fallback=()=>({text:"暦の話"});
 assert.equal(r.next({fallback}).text,"暦の話");
 let resolve;const pending=r.refresh(()=>new Promise(res=>resolve=res));
 assert.equal(r.next({fallback}).text,"暦の話");
 await Promise.resolve();resolve(snap());assert.equal(await pending,true);
 assert.equal(r.next({random:()=>0,fallback}).id,news.id);
 assert.equal(await r.refresh(()=>{throw Error("offline")}),false);
 assert.equal(r.next({fallback}).text,"暦の話");
 let aborted=false;assert.equal(await r.refresh(({signal})=>new Promise(()=>signal.addEventListener("abort",()=>aborted=true))),false);assert.equal(aborted,true);
});
test("M35 corrected empty snapshot replaces old data, rollback and late result cannot revive it",async()=>{
 const r=createReader({clock:()=>now});
 assert.equal(await r.refresh(()=>snap()),true);
 let resolve;const pending=r.refresh(()=>new Promise(res=>resolve=res));await Promise.resolve();
 assert.equal(await r.refresh(()=>snap([],{generatedAt:"2026-12-16T08:00:01Z",revokedTopicIds:[news.topicId]})),true);
 resolve(snap());assert.equal(await pending,false);
 assert.equal(await r.refresh(()=>snap()),false);
 assert.equal(r.next({fallback:()=>null}),null);
});
test("M35 reader checks expiry again at every selection",async()=>{
 let current=now;const r=createReader({clock:()=>current});assert.equal(await r.refresh(()=>snap([news])),true);
 current=Date.parse(news.validUntil);assert.equal(r.next({fallback:()=>null}),null);
});
