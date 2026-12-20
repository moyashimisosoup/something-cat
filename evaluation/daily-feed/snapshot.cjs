"use strict";
// M26c isolated evaluation. No network, no production wiring.
// The caller supplies a previously reviewed snapshot. Validation is not fact-checking.
const HOUR=3600000, MAX_BYTES=65536, MAX_ITEMS=60;
const SOURCES=Object.freeze({
 jma:{name:"気象庁",hosts:["www.data.jma.go.jp","ds.data.jma.go.jp","www.jma.go.jp"],category:"weather"},
 jaxa:{name:"JAXA",hosts:["www.jaxa.jp","global.jaxa.jp"],category:"news"},
 nasa:{name:"NASA",hosts:["www.nasa.gov","science.nasa.gov"],category:"news"}
});
const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const id=x=>typeof x==="string"&&/^[a-z0-9][a-z0-9_-]{0,79}$/.test(x);
const plain=(x,max)=>typeof x==="string"&&x.length>0&&[...x].length<=max&&x.trim()===x&&!/[<>\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(x);
function instant(x){
 if(typeof x!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(x))return NaN;
 const n=Date.parse(x);return Number.isFinite(n)&&new Date(n).toISOString().replace(".000Z","Z")===x?n:NaN;
}
function sourceUrl(x,source){
 if(typeof x!=="string"||x.length>1000)return false;
 try{const u=new URL(x);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&source.hosts.includes(u.hostname);}catch{return false;}
}
const jstDay=n=>new Date(n+9*HOUR).toISOString().slice(0,10);
const jstTime=n=>new Date(n+9*HOUR).toISOString().slice(11,16);
function normalize(item,generated,now){
 if(!obj(item)||!id(item.id)||!id(item.topicId)||!Object.hasOwn(SOURCES,item.source))return null;
 const s=SOURCES[item.source];
 if(item.category!==s.category||!sourceUrl(item.sourceUrl,s)||item.quality!=="reviewed")return null;
 const expires=instant(item.validUntil);
 if(!Number.isFinite(expires)||expires<=now||expires<=generated)return null;
 const common={id:item.id,topicId:item.topicId,category:item.category,source:s.name,sourceUrl:item.sourceUrl,validUntil:item.validUntil};
 if(item.category==="news"){
  const p=instant(item.publishedAt);
  if(!Number.isFinite(p)||p>generated||p>now||now-p>=48*HOUR||expires>p+48*HOUR||!plain(item.text,140))return null;
  if(item.eventAt!==undefined){const e=instant(item.eventAt);if(!Number.isFinite(e)||e>p)return null;}
  if(item.scope!=="science_culture")return null;
  return {...common,publishedAt:item.publishedAt,...(item.eventAt?{eventAt:item.eventAt}:{}),text:jstDay(p).slice(5).replace("-","月")+"日（日本時間）、"+s.name+"が発表。"+item.text};
 }
 // Structured observations, never accept free-form claims about weather.
 const o=instant(item.observedAt);
 if(!Number.isFinite(o)||o>generated||o>now||now-o>=12*HOUR||expires>o+12*HOUR||item.observationDay!==jstDay(o)||item.observationDay!==jstDay(now))return null;
 if(item.scope!=="jma_national_reporting_stations"||item.metric!=="daily_max_temperature"||item.unit!=="C"||item.complete!==true||item.observationQuality!=="normal")return null;
 if(!Number.isFinite(item.value)||item.value< -80||item.value>65||Math.abs(item.value*10-Math.round(item.value*10))>1e-7)return null;
 if(!Array.isArray(item.stations)||item.stations.length<1||item.stations.length>20||!item.stations.every(x=>plain(x,40))||new Set(item.stations).size!==item.stations.length)return null;
 return {...common,observedAt:item.observedAt,observationDay:item.observationDay,text:"今日"+jstTime(o)+"時点（日本時間）、気象庁の集計対象観測点で最高気温は"+item.stations.join("、")+"の"+item.value.toFixed(1)+"℃"+(item.stations.length>1?"（同率）":"")+"。"};
}
// Envelope validity is distinct from an intentionally empty/withdrawn feed.
function envelope(raw,now){
 if(!Number.isFinite(now)||typeof raw!=="string"||Buffer.byteLength(raw,"utf8")>MAX_BYTES)return null;
 let data;try{data=JSON.parse(raw);}catch{return null;}
 if(!obj(data)||data.schemaVersion!==1||!Array.isArray(data.items)||data.items.length>MAX_ITEMS)return null;
 const generated=instant(data.generatedAt);
 if(!Number.isFinite(generated)||generated>now||now-generated>=48*HOUR)return null;
 const revoked=data.revokedTopicIds??[];
 if(!Array.isArray(revoked)||revoked.length>MAX_ITEMS||!revoked.every(id)||new Set(revoked).size!==revoked.length)return null;
 return {data,generated,revoked:new Set(revoked)};
}
function accept(raw,now){
 const e=envelope(raw,now);if(!e)return [];
 const out=[],ids=new Set(),topics=new Set();
 for(const item of e.data.items){
  const q=normalize(item,e.generated,now);
  if(!q||e.revoked.has(q.topicId)||ids.has(q.id)||topics.has(q.topicId))continue;
  ids.add(q.id);topics.add(q.topicId);out.push(q);
 }
 return out;
}
function choose(raw,now,{recent=[],random=Math.random,fallback=()=>null}={}){
 const pool=accept(raw,now).filter(x=>!recent.includes(x.topicId));
 if(!pool.length)return fallback();
 const n=random();if(!Number.isFinite(n)||n<0||n>=1)return fallback();
 return pool[Math.floor(n*pool.length)];
}
module.exports={accept,choose,envelope,instant,jstDay,MAX_BYTES,MAX_ITEMS};
