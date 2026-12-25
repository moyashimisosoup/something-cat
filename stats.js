/* The owner's report. Records come from anyone, so every value is checked
   again here and only ever written as text. */
const CAT_STATS=(()=>{
 const FIELDS=["visitDays","opens","touchedOpens","seconds","leftResting","leftSilent","touch","speech","quiet","rest","lookup","search"];
 const BINS=[["0回",0,0],["1〜4回",1,4],["5〜19回",5,19],["20〜49回",20,49],["50回以上",50,Infinity]];
 const DAY=86400000,LIMIT=10000;
 const median=list=>{const a=[...list].sort((x,y)=>x-y),n=a.length;return n?(n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2):null;};
 const ratio=(a,b)=>b?a/b:null;
 const sum=(rows,k)=>rows.reduce((n,r)=>n+r[k],0);
 function parse(document){
  const f=document?.fields||{},m=/\/([a-z0-9]{20})_(\d{4}-\d{2}-\d{2})$/.exec(document?.name||"");
  if(!m||f.day?.stringValue!==m[2])return null;
  const row={id:m[1],day:m[2],build:String(f.build?.stringValue||"unknown").slice(0,12)};
  for(const k of FIELDS){const n=Number(f[k]?.integerValue);if(!Number.isSafeInteger(n)||n<0)return null;row[k]=n;}
  return row;
 }
 const STATES={new:"まだ",right:"合っていた",fixed:"直した"};
 function parseReport(document){
  const f=document?.fields||{},m=/\/cat_reports\/([a-z0-9]{20})$/.exec(document?.name||""),text=(k,n)=>String(f[k]?.stringValue||"").slice(0,n);
  if(!m||!text("item",120)||!/^\d{4}-\d{2}-\d{2}$/.test(text("day",20)))return null;
  return {name:document.name,item:text("item",120),line:text("line",200),day:text("day",10),build:text("build",12),state:Object.hasOwn(STATES,text("state",10))?text("state",10):"new"};
 }
 // One row per story: how often it was doubted, and what the check found. New ones first.
 function groupReports(list){
  const groups=new Map();
  for(const r of list){const g=groups.get(r.item)||{item:r.item,lines:[],names:[],count:0,first:r.day,last:r.day,state:null};groups.set(r.item,g);
   g.count++;if(r.line&&!g.lines.includes(r.line))g.lines.push(r.line);if(r.day<g.first)g.first=r.day;if(r.day>g.last)g.last=r.day;
   if(r.state==="new")g.names.push(r.name);if(g.state===null||r.state==="new")g.state=r.state;}
  return [...groups.values()].sort((a,b)=>(a.state!=="new")-(b.state!=="new")||b.count-a.count||(a.last<b.last?1:-1));
 }
 const reportText=groups=>groups.filter(g=>g.state==="new").map(g=>"- "+g.item+"（"+g.count+"件、"+g.first+"〜"+g.last+"）\n  "+g.lines.join("\n  ")).join("\n");
 function summary(rows){
  const touched=rows.filter(r=>r.touch>0),ids=new Map();
  for(const r of rows)ids.set(r.id,Math.max(ids.get(r.id)||0,r.visitDays));
  return {people:ids.size,visits:rows.length,touched:ratio(touched.length,rows.length),touches:median(touched.map(r=>r.touch)),
   answered:ratio(sum(touched,"speech"),sum(touched,"speech")+sum(touched,"quiet")),seconds:median(touched.map(r=>r.seconds)),
   returned:ratio([...ids.values()].filter(n=>n>=2).length,ids.size),leftSilent:ratio(sum(touched,"leftSilent"),touched.length),leftResting:ratio(sum(touched,"leftResting"),touched.length)};
 }
 const dates=(today,days)=>Array.from({length:days},(_,i)=>new Date(Date.parse(today+"T00:00:00Z")-(days-1-i)*DAY).toISOString().slice(0,10));
 function report(all,today,days){
  const list=dates(today,days),rows=all.filter(r=>r.day>=list[0]&&r.day<=today);
  const group=(key)=>{const m=new Map();for(const r of rows)m.set(r[key],[...(m.get(r[key])||[]),r]);return m;};
  const byDay=group("day");
  return {total:summary(rows),
   days:list.map(day=>{const d=byDay.get(day)||[],touched=d.filter(r=>r.touch>0).length;return {day,people:d.length,touched,only:d.length-touched,summary:summary(d)};}),
   bins:BINS.map(([label,a,b])=>({label,people:rows.filter(r=>r.touch>=a&&r.touch<=b).length})),
   builds:[...group("build")].map(([build,d])=>({build,from:d.map(r=>r.day).sort()[0],summary:summary(d)})).sort((a,b)=>a.from<b.from?1:-1)};
 }
 // A fixed, clearly labelled sample, so that the page can be seen before any data exists.
 function sample(today){
  let s=20261224;const random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const id=n=>"sample"+String(n).padStart(14,"0"),rows=[];
  dates(today,90).forEach((day,i)=>{const n=3+Math.floor(random()*9);for(let j=0;j<n;j++){
   const newer=i>=70,touch=random()<(newer?.75:.6)?1+Math.floor((random()**2)*(newer?70:35)):0,talk=newer?.7:.5,speech=Math.round(touch*talk),visitDays=1+Math.floor(random()**3*6);
   rows.push({id:id(visitDays>1?Math.floor(random()*40):1000+i*20+j),day,build:newer?"見本・新":"見本・旧",visitDays,opens:1+Math.floor(random()*2),touchedOpens:touch?1:0,seconds:touch?10+touch*4:Math.floor(random()*12),
    leftResting:touch>25&&random()<.3?1:0,leftSilent:touch&&random()<(newer?.1:.3)?1:0,touch,speech,quiet:touch-speech,rest:touch>25?1:0,lookup:random()<.1?1:0,search:0});}});
  return rows.filter((r,i)=>rows.findIndex(x=>x.id===r.id&&x.day===r.day)===i);
 }
 const sampleReports=today=>[["wonder:baikal/whisker","猫のヒゲでいうと、2.8万本ぶんの深さだよ。","new"],["wonder:baikal/whisker","猫のヒゲでいうと、2.8万本ぶんの深さだよ。","new"],["wonder:vostok","世界で一番寒かった日はね、南極で、マイナス89.2度だったんだよ。","right"]]
  .map(([item,line,state],i)=>({name:"sample/cat_reports/"+i,item,line,state,day:today,build:"見本"}));
 async function call(config,token,method,body){
  const res=await fetch("https://firestore.googleapis.com/v1/projects/"+config.projectId+"/databases/(default)/documents:"+method,{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(body)});
  if(!res.ok){const e=new Error("HTTP "+res.status);e.status=res.status;throw e;}
  return res.json();
 }
 const query=(op,day,limit,collectionId="cat_stats_days")=>({structuredQuery:{from:[{collectionId}],where:{fieldFilter:{field:{fieldPath:"day"},op,value:{stringValue:day}}},orderBy:[{field:{fieldPath:"day"},direction:"DESCENDING"}],limit}});
 // Firestore's own expiry needs a paid plan, so a visit by the owner clears what is over a year old.
 async function removeExpired(config,token,today){
  const past=dates(today,368)[0],old=[];
  for(const name of ["cat_stats_days","cat_reports"])old.push(...(await call(config,token,"runQuery",query("LESS_THAN",past,200,name))).filter(x=>x.document));
  if(old.length)await call(config,token,"commit",{writes:old.map(x=>({delete:x.document.name}))});
  return old.length;
 }
 const fetchReports=async(config,token)=>(await call(config,token,"runQuery",query("GREATER_THAN_OR_EQUAL","2026-01-01",2000,"cat_reports"))).filter(x=>x.document).map(x=>parseReport(x.document)).filter(Boolean);
 const markReports=(config,token,names,state)=>call(config,token,"commit",{writes:names.slice(0,400).map(name=>({update:{name,fields:{state:{stringValue:state}}},updateMask:{fieldPaths:["state"]},currentDocument:{exists:true}}))});
 async function fetchRows(config,token,from){
  const docs=(await call(config,token,"runQuery",query("GREATER_THAN_OR_EQUAL",from,LIMIT))).filter(x=>x.document);
  return {rows:docs.map(x=>parse(x.document)).filter(Boolean),full:docs.length>=LIMIT};
 }

 const pct=x=>x===null?"—":Math.round(x*100)+"%",num=x=>x===null?"—":x.toLocaleString("ja-JP",{maximumFractionDigits:1}),time=x=>x===null?"—":x<60?Math.round(x)+"秒":Math.floor(x/60)+"分"+Math.round(x%60)+"秒";
 function start(){
  const $=id=>document.getElementById(id),SVG="http://www.w3.org/2000/svg",config=globalThis.CAT_USAGE_CONFIG,today=CAT_USAGE.localDate(Date.now());
  const el=(tag,text,parent)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;parent?.append(n);return n;};
  const svg=(tag,attrs,parent)=>{const n=document.createElementNS(SVG,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);parent?.append(n);return n;};
  let doubted=[],rows=[],days=30,user=null,auth=null;
  const tip=$("tip");
  function hover(node,text){
   const show=()=>{const r=node.getBoundingClientRect();tip.textContent=text;tip.hidden=false;const w=tip.offsetWidth;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+"px";tip.style.top=Math.max(8,r.top-tip.offsetHeight-6)+"px";};
   node.setAttribute("tabindex","0");node.setAttribute("role","img");node.setAttribute("aria-label",text.replace(/\n/g,"、"));
   for(const e of ["pointerenter","focus"])node.addEventListener(e,show);for(const e of ["pointerleave","blur"])node.addEventListener(e,()=>{tip.hidden=true;});
  }
  const bar=(x,y,w,h,round)=>{const r=round?Math.min(4,w/2,h):0;return `M${x} ${y+h}V${y+r}q0 ${-r} ${r} ${-r}h${w-2*r}q${r} 0 ${r} ${r}V${y+h}z`;};
  function columns(host,items,{every=1}){
   host.replaceChildren();
   const W=Math.max(300,host.clientWidth||760),H=190,L=34,B=24,T=16,top=Math.max(1,...items.map(i=>i.parts.reduce((n,p)=>n+p.value,0)));
   const step=[1,2,5,10,20,50,100,200,500,1000,2000,5000].find(s=>top/s<=4)||10000,max=Math.ceil(top/step)*step,y=v=>T+(H-T-B)*(1-v/max),band=(W-L)/items.length,w=Math.max(1,Math.min(24,band-2));
   const s=svg("svg",{viewBox:`0 0 ${W} ${H}`,role:"group"},host);
   for(let v=0;v<=max;v+=step){svg("line",{class:"grid",x1:L,x2:W,y1:y(v),y2:y(v)},s);svg("text",{x:L-8,y:y(v)+4,"text-anchor":"end"},s).textContent=v;}
   items.forEach((item,i)=>{const x=L+band*i+(band-w)/2,parts=item.parts.filter(p=>p.value>0);let base=0;
    parts.forEach((p,k)=>{const y0=y(base),y1=y(base+p.value),gap=k?Math.min(2,(y0-y1)/2):0;svg("path",{class:p.kind,d:bar(x,y1,w,y0-y1-gap,k===parts.length-1)},s);base+=p.value;});
    if((items.length-1-i)%every===0)svg("text",{x:x+w/2,y:H-6,"text-anchor":"middle"},s).textContent=item.label;
    if(item.direct)svg("text",{x:x+w/2,y:y(base)-5,"text-anchor":"middle"},s).textContent=base;
    hover(svg("rect",{class:"hit",x:L+band*i,y:T,width:band,height:H-T-B},s),item.tip);});
  }
  function table(host,head,body){host.replaceChildren();const h=el("tr",undefined,el("thead",undefined,host));for(const t of head)el("th",t,h).scope="col";const b=el("tbody",undefined,host);for(const r of body){const tr=el("tr",undefined,b);for(const c of r)el("td",c,tr);}}
  const HEAD=["人","触った割合","触った回数","返事が出た割合","触った人の滞在","返事がないまま離れた","休息中に離れた"];
  const cells=s=>[num(s.people),pct(s.touched),num(s.touches),pct(s.answered),time(s.seconds),pct(s.leftSilent),pct(s.leftResting)];
  function draw(){
   const r=report(rows,today,days),t=r.total;$("report").hidden=false;$("tiles").replaceChildren();
   for(const [label,value] of [["来た人",num(t.people)+"人"],["猫に触った割合",pct(t.touched)],["触った回数（中央値）",t.touches===null?"—":num(t.touches)+"回"],["触って返事が出た割合",pct(t.answered)],["触った人の滞在（中央値）",time(t.seconds)],["別の日にも来た割合",pct(t.returned)],["返事がないまま離れた割合",pct(t.leftSilent)],["休息中に離れた割合",pct(t.leftResting)]]){
    const d=el("div",undefined,$("tiles"));d.className="tile";el("span",label,d);el("strong",value,d);}
   const short=d=>Number(d.slice(5,7))+"/"+Number(d.slice(8));
   columns($("daily"),r.days.map(d=>({label:short(d.day),parts:[{kind:"touched",value:d.touched},{kind:"only",value:d.only}],tip:short(d.day)+"\n触った人 "+d.touched+"\n開いただけ "+d.only})),{every:days===7?1:days===30?(innerWidth<600?7:3):(innerWidth<600?21:10)});
   columns($("touches"),r.bins.map(b=>({label:b.label,direct:true,parts:[{kind:"touched",value:b.people}],tip:b.label+"\n"+b.people+"人・日"})),{});
   table($("builds"),["版",'最初の日',...HEAD],r.builds.map(b=>[b.build,short(b.from),...cells(b.summary)]));
   table($("days"),["日",...HEAD],[...r.days].reverse().filter(d=>d.people).map(d=>[short(d.day),...cells(d.summary)]));
  }
  function drawReports(mark){
   const host=$("reports"),groups=groupReports(doubted),waiting=groups.filter(g=>g.state==="new");
   $("reports-note").textContent=!groups.length?"報告はまだありません。":"まだ確かめていない話が"+waiting.length+"件あります。";
   $("reports-copy").hidden=!waiting.length;host.replaceChildren();if(!groups.length)return;
   table(host,["話","猫が言ったこと","報告","最後の日","確認"],groups.map(g=>[g.item,g.lines.join(" ／ "),g.count+"件",g.last,g.state==="new"?"":STATES[g.state]]));
   groups.forEach((g,i)=>{if(g.state!=="new")return;const cell=host.querySelectorAll("tbody tr")[i].lastChild;
    for(const state of ["right","fixed"]){const b=el("button",STATES[state],cell);b.type="button";b.addEventListener("click",()=>mark(g,state));}});
  }
  async function mark(g,state){
   try{if(user)await markReports(config,await user.getIdToken(),g.names,state);}catch{$("reports-note").textContent="確認の結果を書き込めませんでした。";return;}
   for(const r of doubted)if(g.names.includes(r.name))r.state=state;drawReports(mark);
  }
  $("reports-copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(reportText(groupReports(doubted)));$("reports-note").textContent="コピーしました。";}catch{$("reports-note").textContent="コピーできませんでした。";}});
  const say=text=>{$("message").textContent=text;};
  async function refresh(){
   if(!user)return;say("読み込んでいます。");
   try{const from=dates(today,90)[0],token=await user.getIdToken(),got=await fetchRows(config,token,from);rows=got.rows;say(got.full?"件数が上限に達したため、新しい"+LIMIT+"件だけで計算しています。":rows.length?"":"まだ記録がありません。");draw();
    try{doubted=await fetchReports(config,token);drawReports(mark);}catch{$("reports-note").textContent="報告を読み込めませんでした。Firebase のルールが古いかもしれません。";}
    removeExpired(config,token,today).catch(()=>{});}
   catch(e){$("report").hidden=true;say(e.status===403?"このアカウントには見る権限がありません。Firebase の admins に、次の名前のドキュメントを作ってください："+user.uid:"読み込めませんでした。しばらくしてから、もう一度開いてください。");}
  }
  document.querySelectorAll("[data-days]").forEach(b=>b.addEventListener("click",()=>{days=Number(b.dataset.days);document.querySelectorAll("[data-days]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));if(!$("report").hidden)draw();}));
  let resize=null;addEventListener("resize",()=>{clearTimeout(resize);resize=setTimeout(()=>{if(!$("report").hidden)draw();},150);});
  if(new URLSearchParams(location.search).has("demo")){$("mode").hidden=false;rows=sample(today);doubted=sampleReports(today);draw();drawReports(mark);return;}
  if(!config?.projectId){say("統計の送信先がまだ設定されていません。何も記録していません。");return;}
  const at="https://www.gstatic.com/firebasejs/12.7.0/";
  Promise.all([import(at+"firebase-app.js"),import(at+"firebase-auth.js")]).then(([A,B])=>{
   auth=B.getAuth(A.initializeApp({apiKey:config.apiKey,projectId:config.projectId,authDomain:config.projectId+".firebaseapp.com"}));
   $("login").addEventListener("click",()=>B.signInWithPopup(auth,new B.GoogleAuthProvider()).catch(()=>say("ログインできませんでした。")));
   $("logout").addEventListener("click",()=>B.signOut(auth));
   B.onAuthStateChanged(auth,u=>{user=u;$("login").hidden=!!u;$("logout").hidden=!u;if(u)refresh();else{rows=[];$("report").hidden=true;say("ログインすると表示します。");}});
  }).catch(()=>say("ログインの部品を読み込めませんでした。"));
 }
 return Object.freeze({parse,summary,parseReport,groupReports,reportText,report,dates,sample,fetchRows,removeExpired,start});
})();
if(typeof module!=="undefined")module.exports=CAT_STATS;else CAT_STATS.start();
