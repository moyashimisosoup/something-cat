/* Anonymous daily counts, one record per browser and day. No words, no positions,
   no times of day. Nothing runs unless usage-config.js names a project. */
const CAT_USAGE=(()=>{
 const KEY="something-cat.usage.v1",OFF_KEY=KEY+".off",META_KEY="something-cat.meta.v1",COLLECTION="cat_stats_days",REPORTS="cat_reports",REPORTED_KEY="something-cat.reported.v1";
 const COUNTS=Object.freeze(["touch","speech","quiet","rest","lookup","search"]),KEEP_DAYS=365,MAX_SECONDS=6*3600,SILENT_RUN=3;
 const int=(n,max=100000)=>Number.isSafeInteger(n)&&n>0?Math.min(n,max):0;
 const localDate=at=>{const d=new Date(at);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
 const dayNumber=date=>Math.round(Date.parse(date+"T00:00:00Z")/86400000);
 function newId(bytes=n=>crypto.getRandomValues(new Uint8Array(n))){return [...bytes(20)].map(b=>"abcdefghijklmnopqrstuvwxyz012345"[b&31]).join("");}
 // Whether this page may count at all. A browser asking not to be tracked is respected.
 function allowed({config,hostname,navigator:n={},off=false}){
  return !!config?.projectId&&!!config.apiKey&&config.hosts.includes(hostname)&&!off&&!n.webdriver&&n.globalPrivacyControl!==true&&n.doNotTrack!=="1";
 }
 function fieldsOf(row){
  return Object.fromEntries(Object.entries(row).map(([k,v])=>[k,k==="expiresAt"?{timestampValue:v}:typeof v==="number"?{integerValue:String(v)}:{stringValue:v}]));
 }
 function request(config,id,row){return write(config,COLLECTION+"/"+id+"_"+row.day,row);}
 function write(config,path,row){
  const root="projects/"+config.projectId+"/databases/(default)/documents",name=root+"/"+path;
  // text/plain keeps this a simple request, so it can still leave while the page closes.
  return ["https://firestore.googleapis.com/v1/"+root+":commit?key="+encodeURIComponent(config.apiKey),
   {method:"POST",keepalive:true,credentials:"omit",headers:{"Content-Type":"text/plain"},body:JSON.stringify({writes:[{update:{name,fields:fieldsOf(row)}}]})}];
 }
 function create({storage,clock=Date.now,makeId=newId,build="unknown"}){
  const read=key=>{try{return JSON.parse(storage.getItem(key)||"null");}catch{return null;}};
  let state=read(KEY),touched=false,silent=0,counted=false;
  if(state?.version!==1||!/^[a-z0-9]{20}$/.test(state.id||""))state=null;
  const save=()=>{try{storage.setItem(KEY,JSON.stringify(state));}catch{}};
  const blank=()=>({opens:0,touchedOpens:0,seconds:0});
  function open(){
   const day=localDate(clock());
   if(state?.day!==day){
    // Someone who already knew the cat before counting began is not a first-time visitor.
    const meta=state?null:read(META_KEY),before=state?int(state.visitDays):Array.isArray(meta?.days)?meta.days.length:0;
    state={version:1,id:state?.id||makeId(),day,visitDays:before+1,...blank()};counted=false;
   }
   if(!counted){counted=true;state.opens=int(state.opens)+1;if(touched)state.touchedOpens++;}
   save();
  }
  function touch(){open();if(!touched){touched=true;state.touchedOpens=int(state.touchedOpens)+1;save();}silent++;}
  function spoke(){silent=0;}
  function seconds(n){open();state.seconds=Math.min(MAX_SECONDS,int(state.seconds)+int(Math.round(n)));save();}
  function row({resting=false}={}){
   open();const meta=read(META_KEY),today=meta&&meta.day===dayNumber(state.day)?meta.today:null;
   const out={v:1,day:state.day,build:String(build).slice(0,12),visitDays:int(state.visitDays,1000),opens:int(state.opens),touchedOpens:int(state.touchedOpens),seconds:int(state.seconds),
    leftResting:touched&&resting?1:0,leftSilent:touched&&!resting&&silent>=SILENT_RUN?1:0};
   for(const k of COUNTS)out[k]=int(today?.[k]);
   out.expiresAt=new Date(clock()+KEEP_DAYS*86400000).toISOString();
   return out;
  }
  return {open,touch,spoke,seconds,row,get id(){return state?.id;}};
 }
 // "This may be wrong": one story and the line the cat said. It carries no visitor id,
 // and leaves only when the button is pressed, whatever was chosen about counting.
 const itemOf=data=>String(data.factId||data.category+"："+data.label).slice(0,120);
 function reportRow(data,{clock=Date.now,build="unknown"}={}){
  return {v:1,day:localDate(clock()),build:String(build).slice(0,12),item:itemOf(data),line:String(data.spoken||"").slice(0,200),state:"new",expiresAt:new Date(clock()+KEEP_DAYS*86400000).toISOString()};
 }
 function createReports({config,storage,build=()=>"unknown",clock=Date.now,makeId=newId,post=(...a)=>fetch(...a)}){
  let sent;try{sent=JSON.parse(storage.getItem(REPORTED_KEY)||"[]");}catch{}
  if(!Array.isArray(sent))sent=[];
  return {has:data=>sent.includes(itemOf(data)),
   async send(data){
    try{const res=await post(...write(config,REPORTS+"/"+makeId(),reportRow(data,{clock,build:build()})));if(!res.ok)return false;}catch{return false;}
    sent=[...sent.filter(x=>x!==itemOf(data)),itemOf(data)].slice(-200);try{storage.setItem(REPORTED_KEY,JSON.stringify(sent));}catch{}
    return true;
   }};
 }
 let box=null,version="unknown";
 function reports(){
  if(box)return box;const config=globalThis.CAT_USAGE_CONFIG;
  if(!config?.projectId||!config.apiKey||!config.hosts.includes(location.hostname)||navigator.webdriver)return null;
  let storage={getItem:()=>null,setItem(){}};try{storage=window.localStorage;}catch{}
  return box=createReports({config,storage,build:()=>version});
 }
 function setOff(storage,off){try{if(off){storage.setItem(OFF_KEY,"1");storage.removeItem(KEY);}else storage.removeItem(OFF_KEY);}catch{}}
 function optedOut(storage){try{return storage.getItem(OFF_KEY)==="1";}catch{return true;}}
 // Browser glue. The cat itself never waits for, or learns about, this.
 async function start(){
  const config=globalThis.CAT_USAGE_CONFIG;if(!config?.projectId)return;
  const notice=document.getElementById("usage-notice");if(notice)notice.hidden=false;
  fetch("version.json").then(r=>r.json()).then(v=>{version=String(v.commit).slice(0,7);}).catch(()=>{});
  let storage;try{storage=window.localStorage;}catch{return;}
  const may=()=>allowed({config,hostname:location.hostname,navigator,off:optedOut(storage)});
  if(!may())return;
  // Listen first: a touch must not be missed while version.json is on its way.
  const cat=document.getElementById("cat"),live=document.getElementById("speech-live"),early=[];
  let usage=null,since=document.hidden?null:performance.now(),sent="",sentAt=-Infinity;
  const act=name=>usage?usage[name]():early.push(name);
  cat.addEventListener("click",()=>act("touch"));
  new MutationObserver(()=>{if(live.textContent)act("spoke");}).observe(live,{childList:true,characterData:true,subtree:true});
  const settle=()=>{if(since===null)return;const now=performance.now();usage.seconds((now-since)/1000);since=now;};
  function send(){
   if(!usage||!may())return;settle();
   const row=usage.row({resting:!!window.CAT_WORLD_CONTEXT?.().resting}),key=JSON.stringify({...row,expiresAt:0,seconds:0});
   if(key===sent&&performance.now()-sentAt<60000)return;
   sent=key;sentAt=performance.now();
   try{fetch(...request(config,usage.id,row)).catch(()=>{});}catch{}
  }
  document.addEventListener("visibilitychange",()=>{if(document.hidden){send();since=null;}else since=performance.now();});
  addEventListener("pagehide",send);
  let build="unknown";try{build=String((await (await fetch("version.json")).json()).commit).slice(0,7);}catch{}
  usage=create({storage,build});if(!document.hidden||early.length)usage.open();early.forEach(name=>usage[name]());
  // A phone may kill the page without telling it, so a record is also left early on.
  setTimeout(()=>{if(!document.hidden)send();},8000);
  setInterval(()=>{if(!document.hidden)send();},60000);
 }
 return Object.freeze({KEY,OFF_KEY,COLLECTION,REPORTS,REPORTED_KEY,reportRow,createReports,reports,write,COUNTS,KEEP_DAYS,localDate,newId,allowed,request,create,optedOut,setOff,start});
})();
if(typeof module!=="undefined")module.exports=CAT_USAGE;else if(document.getElementById("cat"))CAT_USAGE.start();
