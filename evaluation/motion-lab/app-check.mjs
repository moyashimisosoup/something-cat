import {chromium} from "playwright";
import assert from "node:assert/strict";
import {mkdir,writeFile,access} from "node:fs/promises";
const dir=new URL("./reports/",import.meta.url);await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const errors=[],checks=[];
// Existing focused regressions start after today's greeting; a separate real
// page below exercises the greeting and persistence without this fixture.
// Add after any script that fixes the clock: the date and weather of that day were already said.
async function greeted(p){await p.addInitScript(()=>{const d=new Date(),two=n=>String(n).padStart(2,"0");localStorage.setItem("something-cat.today.v1",JSON.stringify({version:1,day:d.getFullYear()+"-"+two(d.getMonth()+1)+"-"+two(d.getDate()),place:"130000"}));});}
// The forecast is never fetched for real here.
async function forecast(p,weather){await p.route("https://www.jma.go.jp/**",route=>{const d=new Date(),two=n=>String(n).padStart(2,"0"),day=d.getFullYear()+"-"+two(d.getMonth()+1)+"-"+two(d.getDate());return route.fulfill({contentType:"application/json",headers:{"access-control-allow-origin":"*"},body:JSON.stringify([{timeSeries:[{timeDefines:[day+"T05:00:00+09:00"],areas:[{area:{name:"x",code:"000000"},weathers:[weather(route.request().url())]}]}]}])});});}
async function regressionPage(options){const p=await browser.newPage(options);await greeted(p);await p.addInitScript(()=>{const d=new Date(),day=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;localStorage.setItem("something-cat.daily-topic.v1",JSON.stringify({version:1,history:[{day,id:"skipped"}]}));
 // Any key ends the pre-touch invitation, so these checks start from a still cat.
 addEventListener("load",()=>document.dispatchEvent(new KeyboardEvent("keydown",{key:"Shift"})));});return p;}
// The greeting belongs to people who came before; a newcomer hears something else first.
async function cameBefore(p){await p.addInitScript(()=>{if(localStorage.getItem("something-cat.meta.v1"))return;const d=new Date(),day=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;localStorage.setItem("something-cat.meta.v1",JSON.stringify({version:1,day:day-1,today:{touch:2},total:{touch:2}}));});}
try{
 const newPage=await browser.newPage({viewport:{width:390,height:844}});newPage.on("pageerror",e=>errors.push(e.message));
 await forecast(newPage,url=>url.endsWith("/270000.json")?"雨　夜　くもり":"晴れ　所により　雪");const heard=newPage.waitForResponse(r=>r.url().endsWith("/130000.json"));
 await newPage.goto("http://127.0.0.1:8766/_site/");await newPage.locator("#cat-front").evaluate(i=>i.decode());
 await heard;await newPage.waitForTimeout(100);await newPage.locator("#cat").press("Enter");
 await newPage.waitForFunction(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1"))?.events.some(e=>e.text));
 assert.equal(await newPage.evaluate(()=>localStorage.getItem("something-cat.daily-topic.v1")),null);
 const day=()=>newPage.evaluate(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).events.filter(e=>e.meta.kind==="today").map(e=>e.text));
 assert.match((await day())[0],/^\d+月\d+日、.曜日。東京は、晴れだって。ところによって、雪も。/);
 // The corner button is where the weather is from; another place is told by the cat at once.
 assert.equal(await newPage.locator("#lookup-toggle").innerText(),"天気の場所");await newPage.locator("#lookup-toggle").click();
 assert.equal(await newPage.locator("#lookup-guide select option").count(),47);assert.match(await newPage.locator("#lookup-guide").innerText(),/気象庁の予報/);
 await newPage.screenshot({path:new URL("today-place.png",dir).pathname});
 await newPage.locator("#lookup-guide select").selectOption("270000");
 await newPage.waitForFunction(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).events.some(e=>e.text.startsWith("大阪は、雨のちくもりだって。")));
 assert.equal(await newPage.locator("#lookup-panel").isVisible(),false);
 await newPage.reload();await newPage.locator("#cat").press("Enter");await newPage.waitForTimeout(300);
 assert.equal((await day()).length,2);
 await newPage.close();checks.push("the first touch of a day says the date and the weather of the chosen place, once, and not the line of the day");
 const dailyPage=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:"reduce"});
 dailyPage.on("pageerror",e=>errors.push(e.message));
 await dailyPage.addInitScript(()=>{Math.random=()=>.1;const RealDate=Date;const fixed=new RealDate(2026,11,16,12).getTime();globalThis.Date=class extends RealDate{constructor(...a){super(...(a.length?a:[fixed]));}static now(){return fixed;}};});
 await cameBefore(dailyPage);await greeted(dailyPage);
 await dailyPage.goto("http://127.0.0.1:8766/_site/");await dailyPage.locator("#cat-front").evaluate(i=>i.decode());
 await dailyPage.locator("#cat").tap();
 await dailyPage.waitForFunction(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1"))?.events.some(e=>e.meta.kind==="daily_topic"));
 const greeting=await dailyPage.evaluate(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).events.find(e=>e.meta.kind==="daily_topic"));assert.ok(greeting.text.length);
 assert.equal(await dailyPage.locator("#speech").textContent(),greeting.text);assert.equal(await dailyPage.locator("#lookup-toggle").isVisible(),true);
 // The first press ever is answered in words, and the topic stays; the second opens the panel.
 await dailyPage.locator("#lookup-toggle").tap();assert.match(await dailyPage.locator("#speech").textContent(),/^しらべる？/);
 assert.equal(await dailyPage.locator("#lookup-panel").isVisible(),false);assert.equal(await dailyPage.locator("#lookup-toggle").isVisible(),true);
 await dailyPage.locator("#lookup-toggle").tap();assert.match(await dailyPage.locator("#lookup-reference").getAttribute("href"),/^https:/);
 await dailyPage.mouse.click(12,120);assert.equal(await dailyPage.locator(".environment-object").count(),0);
 assert.equal(await dailyPage.locator("#lookup-panel").isVisible(),true);
 await dailyPage.reload();await dailyPage.locator("#cat").tap();
 assert.equal(await dailyPage.evaluate(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).events.filter(e=>e.meta.kind==="daily_topic").length),1);
 await dailyPage.close();checks.push("M26a first real mobile tap presents sourced daily greeting once across reload");
 const speechPage=await browser.newPage({viewport:{width:390,height:844}});
 speechPage.on("pageerror",e=>errors.push(e.message));
 await speechPage.addInitScript(()=>{Math.random=()=>0;const RealDate=Date;const fixed=new RealDate(2026,11,19,12).getTime();globalThis.Date=class extends RealDate{constructor(...a){super(...(a.length?a:[fixed]));}static now(){return fixed;}};});
 await cameBefore(speechPage);await greeted(speechPage);
 await speechPage.goto("http://127.0.0.1:8766/_site/");await speechPage.locator("#cat-front").evaluate(i=>i.decode());
 await speechPage.locator("#cat").press("Enter");
 await speechPage.waitForFunction(()=>document.getElementById("cat").dataset.motion==="ear-left");
 assert.match(await speechPage.evaluate(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).events.at(-1).text),/今日の言葉/);
 await speechPage.waitForFunction(()=>!document.getElementById("cat").dataset.motion);
 assert.equal(await speechPage.locator("#cat-front").isVisible(),true);
 await speechPage.close();checks.push("M32 actual daily-word utterance cues an ear and restores original artwork");
 const earlyPage=await browser.newPage({viewport:{width:390,height:844}});
 earlyPage.on("pageerror",e=>errors.push(e.message));await earlyPage.addInitScript(()=>{Math.random=()=>0;});await greeted(earlyPage);
 await earlyPage.goto("http://127.0.0.1:8766/_site/");await earlyPage.locator("#cat-front").evaluate(i=>i.decode());
 // The invitation also moves an ear early on; wait past it for the notice itself.
 await earlyPage.waitForFunction(()=>performance.now()>17000&&document.getElementById("cat").dataset.motion==="ear-left"&&!document.querySelector(".environment-object"),null,{timeout:25000});
 await earlyPage.waitForSelector(".environment-object[data-kind=mouse]",{timeout:3000});
 await earlyPage.close();checks.push("M33 early awake idle notice precedes an actually visible event");
 const relationPage=await regressionPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
 relationPage.on("pageerror",e=>errors.push(e.message));
 await relationPage.addInitScript(()=>{Math.random=()=>0;const d=new Date(),day=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
 if(!localStorage.getItem("something-cat.meta.v1"))localStorage.setItem("something-cat.meta.v1",JSON.stringify({version:1,day:day-8,today:{touch:2},total:{touch:2}}));
 if(!localStorage.getItem("something-cat.memory.v1"))localStorage.setItem("something-cat.memory.v1",JSON.stringify({version:1,events:[],moods:[{day,mood:"normal"}]}));
 });
 await relationPage.goto("http://127.0.0.1:8766/_site/");await relationPage.locator("#cat").press("Enter");
 assert.equal(await relationPage.locator("#speech").textContent(),"……おかえり。");
 await relationPage.reload();await relationPage.locator("#cat").press("Enter");
 assert.equal(await relationPage.evaluate(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).events.filter(e=>e.meta.kind==="relationship").length),1);
 await relationPage.close();checks.push("M34 real return greeting on an eight-day gap, no duplication after reload");
 // Pulling the empty space with a real pointer stretches the cat and gets an answer on release.
 const pullPage=await regressionPage({viewport:{width:390,height:844}});pullPage.on("pageerror",e=>errors.push(e.message));
 await pullPage.goto("http://127.0.0.1:8766/_site/");await pullPage.locator("#cat-front").evaluate(i=>i.decode());
 await pullPage.mouse.move(20,120);await pullPage.mouse.down();await pullPage.mouse.move(20,420,{steps:6});
 assert.equal(await pullPage.locator("#cat-stage").getAttribute("data-pull"),"down");
 await pullPage.mouse.up();assert.equal(await pullPage.locator("#cat-stage").getAttribute("data-pull"),null);
 assert.equal(await pullPage.evaluate(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).events.at(-1).meta.kind),"pull");
 // Starting on the cat stays a touch, and the page itself never scrolls.
 await pullPage.waitForTimeout(1200);const pullBox=await pullPage.locator("#cat").boundingBox();
 await pullPage.mouse.move(pullBox.x+160,pullBox.y+160);await pullPage.mouse.down();await pullPage.mouse.move(pullBox.x+160,pullBox.y+300,{steps:4});
 assert.equal(await pullPage.locator("#cat-stage").getAttribute("data-pull"),null);await pullPage.mouse.up();
 assert.equal(await pullPage.evaluate(()=>scrollY),0);
 await pullPage.close();checks.push("pulling empty space stretches the cat, answers once and leaves touches alone");

 // A real two-finger pinch from the browser: the page is already at its smallest, so the cat answers instead.
 const pinchPage=await regressionPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 pinchPage.on("pageerror",e=>errors.push(e.message));await pinchPage.goto("http://127.0.0.1:8766/_site/");
 await pinchPage.locator("#cat-front").evaluate(i=>i.decode());
 await pinchPage.evaluate(()=>{window.pinchSeen=0;new MutationObserver(()=>{if(document.getElementById("cat-stage").dataset.pull==="pinch")window.pinchSeen++;}).observe(document.getElementById("cat-stage"),{attributes:true});});
 const touchInput=await pinchPage.context().newCDPSession(pinchPage);
 await touchInput.send("Input.synthesizePinchGesture",{x:195,y:640,scaleFactor:.4,gestureSourceType:"touch"});
 await pinchPage.waitForFunction(()=>CAT_PRESENCE.PINCH_LINES.smaller.includes(document.getElementById("speech").textContent),{},{timeout:8000});
 assert.ok(await pinchPage.evaluate(()=>window.pinchSeen)>0);assert.equal(await pinchPage.locator("#cat-stage").getAttribute("data-pull"),null);
 await pinchPage.close();checks.push("closing two fingers shrinks the cat for a moment and gets an answer");
 const page=await regressionPage({viewport:{width:390,height:844},deviceScaleFactor:1});
 page.on("pageerror",e=>errors.push(e.message));await page.addInitScript(()=>{Math.random=()=>0;});
 await page.goto("http://127.0.0.1:8766/_site/");
 const cat=page.locator("#cat");await page.locator("#cat-front").evaluate(i=>i.decode());await page.locator("#cat-rear").evaluate(i=>i.decode());
 await page.waitForFunction(()=>document.getElementById("cat").dataset.pose==="front");
 assert.equal(await page.locator("#cat-front").isVisible(),true);assert.equal(await page.locator("#cat-rear").isVisible(),false);
 assert.equal(await page.locator("script[src='vendor/pixi.min.js']").count(),0);
 // Use the actual application's touch path, not a mock renderer.
 const click=async(x,y)=>{const b=await cat.boundingBox();await page.mouse.click(b.x+b.width*x,b.y+b.height*y);};
 await click(.2,.2);await page.waitForFunction(()=>document.getElementById("cat").dataset.motion==="ear-left");
 await page.waitForFunction(()=>document.getElementById("cat").dataset.motionRenderer==="part");
 await page.screenshot({path:new URL("app-ear.png",dir).pathname});
 await page.waitForFunction(()=>!document.getElementById("cat").dataset.motion);
 checks.push("head-touch local ear motion and neutral return");
 await page.waitForTimeout(4000);
 await click(.85,.72);await page.waitForFunction(()=>document.getElementById("cat").dataset.motion==="soft");
 await page.waitForFunction(()=>document.getElementById("cat").dataset.motionRenderer==="fallback");
 await page.waitForFunction(()=>!document.getElementById("cat").dataset.motion);
 await page.waitForSelector("#cat-rig",{state:"attached",timeout:15000});
 await page.waitForTimeout(4000);
 await click(.85,.72);await page.waitForFunction(()=>document.getElementById("cat").dataset.motionRenderer==="rig",{},{timeout:15000});
 await page.screenshot({path:new URL("app-tail.png",dir).pathname});
 await page.waitForFunction(()=>!document.getElementById("cat").dataset.motion);
 checks.push("lazy local Pixi independent-tail renderer and neutral return");
 // Fatigue is deliberately reached by rapid touches, as in the normal app.
 // The first rest of a day needs more touches, and always says when to come back.
 // Nobody tires the cat during the opening, so continue as someone who has touched it before.
 await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem(META_MEMORY_KEY));s.total.touch=1000;localStorage.setItem(META_MEMORY_KEY,JSON.stringify(s));});
 for(let i=0;i<80&&await cat.getAttribute("data-resting")!=="true";i++)await click(.5,.45);
 await page.waitForFunction(()=>document.getElementById("cat").dataset.pose==="rear");
 await page.waitForFunction(()=>/[0-9]+(秒|分)くらい/.test(document.getElementById("speech").textContent),{},{timeout:25000});
 checks.push("rest says when to come back, after any line already on screen");
 assert.equal(await page.locator("#cat-front").isVisible(),false);await page.screenshot({path:new URL("app-rear.png",dir).pathname});
 await page.reload();await page.waitForFunction(()=>document.getElementById("cat").dataset.pose==="rear");
 checks.push("rest switches to mirrored rear and persists across reload");
 // Verify wake from persisted rest using its actual storage contract.
 await page.evaluate(()=>{const key=Object.keys(localStorage).find(k=>k.includes(".rest."));const state=JSON.parse(localStorage.getItem(key));state.until=Date.now()-1;state.startedAt=state.until-1000;localStorage.setItem(key,JSON.stringify(state));window.dispatchEvent(new StorageEvent("storage",{key}));});
 await page.waitForFunction(()=>document.getElementById("cat").dataset.pose==="front");
 checks.push("expired rest returns to original front");
 await page.emulateMedia({reducedMotion:"reduce"});await click(.85,.72);await page.waitForTimeout(200);
 assert.equal(await cat.getAttribute("data-motion"),null);checks.push("reduced motion");
 // An isolated controller on the actual DOM verifies deterministic resting breathing.
 await page.emulateMedia({reducedMotion:"no-preference"});
 await page.evaluate(()=>{const clone=document.getElementById("cat").cloneNode(true);clone.id="test-cat";clone.style.position="fixed";clone.style.left="-1000px";document.body.append(clone);window.testPose=CAT_POSE.createPoseController(clone,{random:()=>0});window.testPose.setResting(true);window.testPose.trigger({trigger:"idle"});});
 await page.waitForFunction(()=>document.getElementById("test-cat").dataset.motionRenderer==="part");
 assert.equal(await page.locator("#test-cat").getAttribute("data-motion"),"breath");
 await page.evaluate(()=>{window.testPose.cancel();document.getElementById("test-cat").remove();});checks.push("resting breathing clip");
 // M7: exercise actual staged raster renderer and finite director in an isolated page.
 const leanPage=await regressionPage({viewport:{width:390,height:844}});
 leanPage.on("pageerror",e=>errors.push(e.message));await leanPage.goto("http://127.0.0.1:8766/_site/");
 await leanPage.locator("#cat-front").evaluate(i=>i.decode());
 await leanPage.evaluate(()=>{
  const root=document.getElementById("cat"),pose=CAT_POSE.createPoseController(root);
  const rolls=[0,0,.8];
  window.m7Director=CAT_DIRECTOR.create({play:pose.playClip,stop:()=>pose.cancel(),random:()=>rolls.shift()});
  window.m7Director.start({kind:"mouse",phase:"appear",side:"right"});
 });
 await leanPage.waitForFunction(()=>document.getElementById("cat").dataset.motion==="lean-right"&&document.getElementById("cat").dataset.motionRenderer==="part");
 await leanPage.waitForTimeout(300);
 const pixels=await leanPage.evaluate(()=>{
  const img=document.getElementById("cat-front"),canvas=document.getElementById("cat-motion"),ref=document.createElement("canvas");ref.width=ref.height=440;
  const ctx=ref.getContext("2d");ctx.drawImage(img,0,0,440,440);
  const a=ctx.getImageData(0,0,440,440).data,b=canvas.getContext("2d").getImageData(0,0,440,440).data;
  let changed=0,base=0;
  for(let y=0;y<440;y++)for(let x=0;x<440;x++){const i=(y*440+x)*4;if(Math.max(...[0,1,2].map(c=>Math.abs(a[i+c]-b[i+c])))>8){changed++;if(y>=378)base++;}}
  return {changed,base};
 });
 assert.ok(pixels.changed>0);assert.equal(pixels.base,0);
 await leanPage.screenshot({path:new URL("app-lean.png",dir).pathname});
 await leanPage.waitForFunction(()=>document.getElementById("cat").dataset.motion==="curious");
 await leanPage.waitForFunction(()=>!document.getElementById("cat").dataset.motion);
 assert.equal(await leanPage.locator("#cat-front").isVisible(),true);
 assert.equal(await leanPage.locator("#cat-motion").isVisible(),false);
 checks.push("M7 staged ear/lean/tail sequence, fixed base pixels and neutral return");
 await leanPage.close();
 // M7.2: real rendered typewriter, final-size bubble, replacement, fish and reduced motion.
 const typePage=await regressionPage({viewport:{width:390,height:844}});
 typePage.on("pageerror",e=>errors.push(e.message));await typePage.goto("http://127.0.0.1:8766/_site/");
 const font=await typePage.evaluate(async()=>{
  const faces=await document.fonts.load('16px "DotGothic16"',"猫古典物語");
  return {loaded:faces.some(f=>f.family.replace(/"/g,"")==="DotGothic16"&&f.status==="loaded"),family:getComputedStyle(document.getElementById("speech")).fontFamily};
 });
 assert.equal(font.loaded,true);assert.ok(font.family.includes("DotGothic16"));
 const typeLine="猫は、まだ窓の外を眺めていたい。";
 await typePage.evaluate(line=>{
  const s=document.getElementById("speech"),live=document.getElementById("speech-live");
  window.typeSample=createSpeechPresenter(s,s.parentNode,{announce:text=>live.textContent=text});
  window.typeSample.show(line);
 },typeLine);
 const typed=typePage.locator("#speech");
 assert.equal(await typed.textContent(),typeLine);
 assert.equal(await typePage.locator("#speech-live").textContent(),typeLine);
 assert.ok(await typed.locator(".speech-unrevealed").count()>0);
 const size1=await typed.evaluate(e=>[e.offsetWidth,e.offsetHeight]);
 await typePage.screenshot({path:new URL("app-typewriter.png",dir).pathname});
 await typePage.waitForFunction(()=>!document.getElementById("speech").dataset.typing);
 assert.deepEqual(await typed.evaluate(e=>[e.offsetWidth,e.offsetHeight]),size1);
 await typePage.evaluate(()=>{typeSample.show("古い手紙を読んでいる。");typeSample.show("もう眠い。");});
 await typePage.waitForFunction(()=>!document.getElementById("speech").dataset.typing);
 assert.equal(await typed.textContent(),"もう眠い。");
 await typePage.evaluate(()=>typeSample.show("鰆"));assert.equal(await typed.getAttribute("data-voice"),"fish");
 assert.equal(await typed.locator(".speech-unrevealed").count(),0);
 await typePage.emulateMedia({reducedMotion:"reduce"});await typePage.evaluate(()=>typeSample.show("ゆっくり休む。"));
 assert.equal(await typed.locator(".speech-unrevealed").count(),0);
 checks.push("M7.2 grapheme reveal, stable bubble layout, interrupted line, fish and reduced-motion accessibility");
 await typePage.close();
 // M8 coordinated rest clip on staged DOM, including original neutral return.
 const drowsePage=await regressionPage({viewport:{width:390,height:844}});
 drowsePage.on("pageerror",e=>errors.push(e.message));await drowsePage.goto("http://127.0.0.1:8766/_site/");
 await drowsePage.locator("#cat-rear").evaluate(i=>i.decode());
 await drowsePage.evaluate(()=>{const root=document.getElementById("cat");window.drowsePose=CAT_POSE.createPoseController(root);drowsePose.setResting(true);drowsePose.playClip("drowse-left");});
 await drowsePage.waitForFunction(()=>document.getElementById("cat").dataset.motionRenderer==="part");
 await drowsePage.waitForTimeout(1750);await drowsePage.screenshot({path:new URL("app-drowse.png",dir).pathname});
 await drowsePage.waitForFunction(()=>!document.getElementById("cat").dataset.motion);
 assert.equal(await drowsePage.locator("#cat-rear").isVisible(),true);assert.equal(await drowsePage.locator("#cat-motion").isVisible(),false);
 checks.push("M8 coordinated rest ear and breathing clip returns to original rear");await drowsePage.close();
 // M9 candidate artwork is only available in the isolated review server, never staged.
 const preview=await regressionPage({viewport:{width:390,height:844}});
 preview.on("pageerror",e=>errors.push(e.message));await preview.goto("http://127.0.0.1:8765/evaluation/sleep-review.html");
 await preview.waitForFunction(()=>!document.getElementById("rest").disabled);
 await preview.locator("#rest").click();await preview.waitForFunction(()=>document.getElementById("view").dataset.key==="sleep");
 await preview.screenshot({path:new URL("m9-sleep-review.png",dir).pathname});
 await preview.locator("#wake").click();await preview.waitForFunction(()=>document.getElementById("view").dataset.key==="front");
 await preview.locator("#rest").click();await preview.locator("#stop").click();await preview.waitForTimeout(800);
 assert.equal(await preview.locator("#view").getAttribute("data-key"),"front");
 await preview.emulateMedia({reducedMotion:"reduce"});await preview.locator("#rest").click();
 assert.equal(await preview.locator("#view").getAttribute("data-key"),"sleep");
 checks.push("M9 isolated candidate image decode, rest/wake key playback, cancellation and reduced motion");await preview.close();
 // M10 bounded stretch: check real raster in staged app and exact neutral return.
 const stretchPage=await regressionPage({viewport:{width:390,height:844}});
 stretchPage.on("pageerror",e=>errors.push(e.message));await stretchPage.goto("http://127.0.0.1:8766/_site/");
 await stretchPage.locator("#cat-front").evaluate(i=>i.decode());
 await stretchPage.evaluate(()=>{window.stretchPose=CAT_POSE.createPoseController(document.getElementById("cat"));stretchPose.playClip("stretch");});
 await stretchPage.waitForFunction(()=>document.getElementById("cat").dataset.motionRenderer==="part");
 await stretchPage.waitForTimeout(800);
 const stretchPixels=await stretchPage.evaluate(()=>{
  const img=document.getElementById("cat-front"),canvas=document.getElementById("cat-motion"),ref=document.createElement("canvas");ref.width=ref.height=440;
  const ctx=ref.getContext("2d");ctx.drawImage(img,0,0);
  const a=ctx.getImageData(0,0,440,440).data,b=canvas.getContext("2d").getImageData(0,0,440,440).data;let changed=0,base=0;
  for(let y=0;y<440;y++)for(let x=0;x<440;x++){const i=(y*440+x)*4;if(Math.max(...[0,1,2].map(c=>Math.abs(a[i+c]-b[i+c])))>8){changed++;if(y>=385)base++;}}return {changed,base};
 });
 assert.ok(stretchPixels.changed>0);assert.equal(stretchPixels.base,0);
 await stretchPage.screenshot({path:new URL("app-stretch.png",dir).pathname});
 await stretchPage.waitForFunction(()=>!document.getElementById("cat").dataset.motion);
 assert.equal(await stretchPage.locator("#cat-front").isVisible(),true);
 assert.equal(await stretchPage.locator("#cat-motion").isVisible(),false);
 checks.push("M10 source-preserving stretch, fixed base pixels, original neutral return");await stretchPage.close();
 // M12 lookup stays separate from the cat, opens only on user action and never sends history.
 const lookupPage=await regressionPage({viewport:{width:390,height:844}});
 lookupPage.on("pageerror",e=>errors.push(e.message));const external=[];
 lookupPage.on("request",r=>{if(!r.url().startsWith("http://127.0.0.1:8766/"))external.push(r.url());});
 await lookupPage.addInitScript(()=>{
  const d=new Date(),day=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
  localStorage.setItem("something-cat.memory.v1",JSON.stringify({version:1,events:[],moods:[{day,mood:"normal"}]}));
  // Ordinary speech is scripted below, so this visitor is already past the opening.
  localStorage.setItem("something-cat.meta.v1",JSON.stringify({version:1,day,total:{touch:1000,lookup:1}}));
  window.lookupRolls=[];Math.random=()=>window.lookupRolls.shift()??.5;
 });
 await lookupPage.goto("http://127.0.0.1:8766/_site/");
 assert.equal(await lookupPage.locator("#lookup").isVisible(),false);
 // Select the target anecdote through the production speaker's next() path.
 await lookupPage.evaluate(()=>{
  const i=ANECDOTES.findIndex(a=>a.id==="konjaku-27-19");
  const slot=(i+.5)/ANECDOTES.length;
  // The fifth roll passes over the fish and the stories that may cut in.
  window.lookupRolls=[.5,.5,.5,.5,.5,.999,slot,slot,slot,slot,.5,.99];
 });
 await lookupPage.locator("#cat").press("Enter");
 await lookupPage.waitForFunction(()=>document.getElementById("lookup-label").textContent==="跳ねる油瓶");
 assert.equal(await lookupPage.locator("#lookup-toggle").isVisible(),true);
 assert.equal(await lookupPage.locator("#lookup-panel").isVisible(),false);
 await lookupPage.locator("#lookup-toggle").click();
 assert.equal(await lookupPage.locator("#lookup-panel").isVisible(),true);
 assert.ok((await lookupPage.locator("#lookup-source").textContent()).includes("今昔物語集"));
 assert.equal(new URL(await lookupPage.locator("#lookup-search").getAttribute("href")).origin,"https://www.google.com");
 assert.equal(await lookupPage.locator("#lookup-search").getAttribute("target"),"_blank");
 assert.deepEqual(external,[]);
 const localStats=await lookupPage.evaluate(()=>JSON.parse(localStorage.getItem(META_MEMORY_KEY)));
 assert.equal(localStats.total.touch,1001);assert.equal(localStats.total.speech,1);assert.equal(localStats.total.lookup,2);assert.equal(localStats.total.search,0);
 await lookupPage.screenshot({path:new URL("app-lookup.png",dir).pathname});
 await lookupPage.keyboard.press("Escape");assert.equal(await lookupPage.locator("#lookup-panel").isVisible(),false);
 // Real input: repeated contact must not replace the current anecdote or increment spoken count.
 const firstLine=await lookupPage.locator("#speech").textContent();
 const spoken=await lookupPage.evaluate(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).totalSpoken);
 for(let i=0;i<4;i++)await lookupPage.locator("#cat").press("Enter");
 assert.equal(await lookupPage.locator("#speech").textContent(),firstLine);
 assert.equal(await lookupPage.evaluate(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).totalSpoken),spoken);
 const afterRapid=await lookupPage.evaluate(()=>JSON.parse(localStorage.getItem(META_MEMORY_KEY)).total);
 assert.equal(afterRapid.touch,1005);assert.equal(afterRapid.speech,1);assert.equal(afterRapid.quiet,4);
 checks.push("M14 actual keyboard contacts, speech, quiet contacts and lookup opens are separate local counters");
 await lookupPage.waitForFunction(()=>!document.getElementById("speech").textContent,{},{timeout:35000});
 await lookupPage.waitForTimeout(3750);
 await lookupPage.evaluate(()=>{window.lookupRolls=[];});
 await lookupPage.locator("#cat").press("Enter");
 await lookupPage.waitForFunction(()=>!!document.getElementById("speech").textContent);
 checks.push("M19 visible line preserved; new eligible speech follows variable pause");
 await lookupPage.waitForFunction(()=>document.getElementById("lookup").hidden);
 assert.equal(await lookupPage.locator("#lookup").isVisible(),false);
 checks.push("M12 optional lookup panel, source label, no external request until link, keyboard close and clear");await lookupPage.close();

 // M27 staged lookup UI and daily bonus provider with a deterministic fixture.
 const wakaPage=await regressionPage({viewport:{width:320,height:568},reducedMotion:"reduce"});
 wakaPage.on("pageerror",e=>errors.push(e.message));const wakaExternal=[];
 wakaPage.on("request",r=>{if(!r.url().startsWith("http://127.0.0.1:8766/"))wakaExternal.push(r.url());});
 await wakaPage.goto("http://127.0.0.1:8766/_site/");
 // Replace the lookup root for an isolated fixture so the real app's listener
 // is not bound twice. The actual DOM, lookup renderer and speech selector are reused.
 await wakaPage.evaluate(()=>{
  const old=document.getElementById("lookup"),root=old.cloneNode(true);old.replaceWith(root);
  const panel=createLookupPanel(root);window.wakaFixture=createSpeaker(()=>.04,null,{onEmit:(text,meta)=>panel.update(lookupForSpeech(text,meta))});
  window.wakaFixture.next();
 });
 for(let i=0;i<4;i++){
  if(i)await wakaPage.evaluate(()=>window.wakaFixture.next());
  assert.equal(await wakaPage.locator("#lookup-label").textContent(),"百人一首 9番・小野小町");
  assert.equal(await wakaPage.locator("#lookup-panel").isVisible(),false);
  await wakaPage.locator("#lookup-toggle").click();
  assert.equal(await wakaPage.locator("#lookup-panel").isVisible(),true);
  assert.match(await wakaPage.locator("#lookup-note").textContent(),/「ながめ」には/);
  assert.match(decodeURIComponent(await wakaPage.locator("#lookup-search").getAttribute("href")),/百人一首 9番 小野小町/);
  assert.ok((await wakaPage.locator("#lookup-panel").boundingBox()).width<=320);
  await wakaPage.keyboard.press("Escape");
 }
 // Pinned lookup: a later speech and even a cleared speech must not steal
 // the panel, its original links or the close-button focus.
 await wakaPage.evaluate(()=>{
  const root=document.getElementById("lookup"),copy=root.cloneNode(true);root.replaceWith(copy);
  window.pinnedLookup=createLookupPanel(copy,{focusCat:()=>document.getElementById("cat").focus()});
  const c=WAKA_CHAINS.find(x=>x.wakaNumber===100);
  window.pinnedLookup.update(lookupForSpeech(c.lines[0],wakaMeta(c)));
 });
 await wakaPage.locator("#lookup-toggle").click();
 const pinnedLabel=await wakaPage.locator("#lookup-label").textContent(),pinnedHref=await wakaPage.locator("#lookup-search").getAttribute("href");
 assert.match(pinnedLabel,/100番/);assert.equal(await wakaPage.locator("#lookup-credit").isVisible(),true);
 await wakaPage.evaluate(()=>{const c=WAKA_CHAINS.find(x=>x.wakaNumber===9);window.pinnedLookup.update(lookupForSpeech(c.lines[0],wakaMeta(c)));});
 assert.equal(await wakaPage.locator("#lookup-label").textContent(),pinnedLabel);
 assert.equal(await wakaPage.locator("#lookup-search").getAttribute("href"),pinnedHref);
 assert.equal(await wakaPage.locator("#lookup-close").evaluate(el=>document.activeElement===el),true);
 await wakaPage.keyboard.press("Escape");
 assert.match(await wakaPage.locator("#lookup-label").textContent(),/9番/);
 await wakaPage.locator("#lookup-toggle").click();await wakaPage.evaluate(()=>window.pinnedLookup.update(null));
 assert.equal(await wakaPage.locator("#lookup-panel").isVisible(),true);
 await wakaPage.keyboard.press("Escape");assert.equal(await wakaPage.locator("#lookup").isVisible(),false);
 assert.equal(await wakaPage.locator("#cat").evaluate(el=>document.activeElement===el),true);
 checks.push("M31 pinned lookup preserves original topic, links and focus across update/clear");
 assert.deepEqual(wakaExternal,[]);
 await wakaPage.evaluate(()=>{
  const root=document.getElementById("lookup"),copy=root.cloneNode(true);root.replaceWith(copy);
  const panel=createLookupPanel(copy),daily=CAT_DAILY.create({clock:()=>new Date(2026,11,17,12),random:()=>0});
  daily.next();let q;for(let i=0;i<CAT_DAILY.FIRST_EXTRA_GAP;i++)q=daily.extra();
  if(q?.meta.dailyForm!=="word")throw Error("expected daily word fixture");
  panel.update(lookupForSpeech(q.text,q.meta));
 });
 await wakaPage.locator("#lookup-toggle").click();assert.match(await wakaPage.locator("#lookup-label").textContent(),/^今日の言葉：/);
 assert.equal(await wakaPage.locator("#lookup-reference").isVisible(),true); // M39: lookup notes now carry a cited reference link
 assert.match(decodeURIComponent(await wakaPage.locator("#lookup-search").getAttribute("href")),/意味$/);
 assert.deepEqual(wakaExternal,[]);
 await wakaPage.screenshot({path:new URL("app-daily-word-lookup.png",dir).pathname});
 await wakaPage.close();checks.push("M27 mobile-sized waka chain and daily word lookup panel; external requests remain opt-in");

 // M19: actual contact feedback without waiting for a speech, including stored rest.
 const lively=await regressionPage({viewport:{width:390,height:844}});
 lively.on("pageerror",e=>errors.push(e.message));
 await lively.addInitScript(()=>{const d=new Date(),day=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;localStorage.setItem("something-cat.memory.v1",JSON.stringify({version:1,events:[],moods:[{day,mood:"normal"}]}));Math.random=()=>.1;});
 await lively.goto("http://127.0.0.1:8766/_site/");await lively.locator("#cat-front").evaluate(i=>i.decode());
 const livelyCat=lively.locator("#cat");await livelyCat.press("Enter");await lively.waitForFunction(()=>!!document.getElementById("speech").textContent);
 const line=await lively.locator("#speech").textContent();await lively.waitForTimeout(250);await livelyCat.press("Enter");
 assert.equal(await lively.locator("#speech").textContent(),line);
 await lively.waitForFunction(()=>!!document.getElementById("cat").dataset.motion||document.getElementById("cat").classList.contains("contact-pulse"));
 await lively.waitForFunction(()=>!document.getElementById("speech").textContent,{},{timeout:35000});
 await lively.waitForTimeout(3800);await livelyCat.press("Enter");await lively.waitForFunction(()=>!!document.getElementById("speech").textContent);
 await lively.close();checks.push("M19 actual keyboard contact visible feedback, unbroken text and subsequent response");

 // M20: exercise actual pointer coordinates, not just the region helper.
 for(const [x,y,region] of [[.24,.19,"ear"],[.85,.65,"tail"],[.44,.68,"belly"],[.25,.84,"paw"],[.45,.44,"face"],[.16,.73,"body"]]){
  const regionPage=await regressionPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
  regionPage.on("pageerror",e=>errors.push(e.message));
  await regionPage.addInitScript(()=>{const d=new Date(),day=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;localStorage.setItem("something-cat.memory.v1",JSON.stringify({version:1,events:[],moods:[{day,mood:"normal"}]}));Math.random=()=>.1;});
  await regionPage.goto("http://127.0.0.1:8766/_site/");await regionPage.locator("#cat-front").evaluate(i=>i.decode());
  const box=await regionPage.locator("#cat").boundingBox();await regionPage.mouse.click(box.x+box.width*x,box.y+box.height*y);
  const event=await regionPage.evaluate(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).events.at(-1));
  assert.equal(event.meta.region,region);assert.equal(event.meta.kind,"contact_murmur");
  assert.ok(await regionPage.evaluate(({region,text})=>BODY_CONTACT_LINES[region].includes(text),{region,text:event.text}));
  await regionPage.close();
 }
 checks.push("M20 actual mobile viewport pointer coordinates select six distinct anatomical reply banks");

 // M21: actual sequence still recognized while the initial speech is visible.
 const commandPage=await regressionPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
 commandPage.on("pageerror",e=>errors.push(e.message));
 await commandPage.addInitScript(()=>{const d=new Date(),day=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;localStorage.setItem("something-cat.memory.v1",JSON.stringify({version:1,events:[],moods:[{day,mood:"normal"}]}));Math.random=()=>.1;});
 await commandPage.goto("http://127.0.0.1:8766/_site/");await commandPage.locator("#cat-front").evaluate(i=>i.decode());
 const commandBox=await commandPage.locator("#cat").boundingBox();
 const hit=async(x,y)=>commandPage.mouse.click(commandBox.x+commandBox.width*x,commandBox.y+commandBox.height*y);
 await hit(.24,.19);await commandPage.waitForFunction(()=>!!document.getElementById("speech").textContent);
 const originalLine=await commandPage.locator("#speech").textContent();
 await hit(.25,.84);await hit(.24,.19);await hit(.85,.65);
 assert.equal(await commandPage.locator("#speech").textContent(),originalLine);
 await commandPage.waitForFunction(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).events.some(e=>e.meta.commandId==="long_story"),{},{timeout:18000});
 const commands=await commandPage.evaluate(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).events.filter(e=>e.meta.commandId==="long_story"));
 assert.equal(commands.length,1);assert.ok(commands[0].text.length>=120);assert.equal(commands[0].meta.fiction,true);
 assert.equal(await commandPage.locator("#speech").textContent(),commands[0].text);
 await commandPage.screenshot({path:new URL("app-touch-command-story.png",dir).pathname});await commandPage.close();
 checks.push("M21 ordered pointer command recognized during speech, one deferred long story, no interruption");

 // M22: actual pointer hold and left/right alternation.
 for(const id of ["ear_secret","paw_song"]){
  const p=await regressionPage({viewport:{width:390,height:844},reducedMotion:"reduce"});p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(()=>{const d=new Date(),day=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;localStorage.setItem("something-cat.memory.v1",JSON.stringify({version:1,events:[],moods:[{day,mood:"normal"}]}));Math.random=()=>.1;});
  await p.goto("http://127.0.0.1:8766/_site/");await p.locator("#cat-front").evaluate(i=>i.decode());
  const box=await p.locator("#cat").boundingBox(),hit=(x,y)=>p.mouse.click(box.x+box.width*x,box.y+box.height*y);
  if(id==="ear_secret"){await p.mouse.move(box.x+box.width*.24,box.y+box.height*.19);await p.mouse.down();await p.waitForTimeout(1600);await p.mouse.up();}
  else for(const x of [.25,.57,.25,.57])await hit(x,.84);
  await p.waitForFunction(id=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).events.some(e=>e.meta.commandId===id),id,{timeout:18000});
  const row=await p.evaluate(id=>JSON.parse(localStorage.getItem(META_MEMORY_KEY)).commands[id],id);assert.equal(row.used,1);
  await p.close();
 }
 checks.push("M22 actual long ear press and alternating paws trigger secret commands and record emitted use");

 // Mobile touch input: artwork is never the hit target; context menu is scoped to the cat.
 const touchPage=await regressionPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:"reduce"});
 touchPage.on("pageerror",e=>errors.push(e.message));
 await touchPage.addInitScript(()=>{const d=new Date(),day=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;localStorage.setItem("something-cat.memory.v1",JSON.stringify({version:1,events:[],moods:[{day,mood:"normal"}]}));Math.random=()=>.1;});
 await touchPage.goto("http://127.0.0.1:8766/_site/");await touchPage.locator("#cat-front").evaluate(i=>i.decode());
 const policy=await touchPage.evaluate(()=>{const cat=document.getElementById("cat"),front=document.getElementById("cat-front"),rear=document.getElementById("cat-rear"),b=cat.getBoundingClientRect();const menu=()=>new MouseEvent("contextmenu",{bubbles:true,cancelable:true});return {hit:document.elementFromPoint(b.x+b.width*.24,b.y+b.height*.19)?.id,front:getComputedStyle(front).pointerEvents,rear:getComputedStyle(rear).pointerEvents,catMenu:cat.dispatchEvent(menu()),outsideMenu:document.querySelector(".world").dispatchEvent(menu()),selection:getComputedStyle(cat).userSelect};});
 assert.deepEqual(policy,{hit:"cat",front:"none",rear:"none",catMenu:false,outsideMenu:true,selection:"none"});
 const tb=await touchPage.locator("#cat").boundingBox(),tx=Math.round(tb.x+tb.width*.24),ty=Math.round(tb.y+tb.height*.19);
 const cdp=await touchPage.context().newCDPSession(touchPage);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:tx,y:ty}]});await touchPage.waitForTimeout(1600);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await touchPage.waitForFunction(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).events.some(e=>e.meta.commandId==="ear_secret"),{},{timeout:18000});
 const touchResult=await touchPage.evaluate(()=>{const s=JSON.parse(localStorage.getItem(META_MEMORY_KEY));return {used:s.commands.ear_secret.used,touches:s.total.touch,long:s.total.long_touch};});assert.deepEqual(touchResult,{used:1,touches:1,long:1});
 await cdp.detach();await touchPage.close();checks.push("Mobile touch hold reaches cat button exactly once; scoped context menu suppression");

 // M23 actual pointer sequences: wait without another click, and respond to the cat.
 for(const id of ["quiet_wait","answer_paw","cancel_wait"]){
  const p=await regressionPage({viewport:{width:390,height:844},reducedMotion:"reduce"});p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(()=>{const d=new Date(),day=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;localStorage.setItem("something-cat.memory.v1",JSON.stringify({version:1,events:[],moods:[{day,mood:"normal"}]}));Math.random=()=>.1;});
  await p.goto("http://127.0.0.1:8766/_site/");await p.locator("#cat-front").evaluate(i=>i.decode());
  const box=await p.locator("#cat").boundingBox(),hit=(x,y)=>p.mouse.click(box.x+box.width*x,box.y+box.height*y);
  const events=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).events);
  if(id==="answer_paw"){
   await hit(.24,.19);await hit(.16,.73);await hit(.45,.44);
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).events.some(e=>e.meta.invitationId==="answer_paw"),{},{timeout:18000});
   assert.equal((await events()).some(e=>e.meta.commandId==="answer_paw"),false);
   await p.waitForFunction(()=>!document.getElementById("speech").textContent,{},{timeout:15000});
   await hit(.25,.84);
  }else{
   await hit(.45,.44);await hit(.16,.73);await hit(.25,.84);
   if(id==="cancel_wait"){
    await p.waitForTimeout(500);await hit(.45,.44);await p.waitForTimeout(7000);
    assert.equal((await events()).some(e=>e.meta.commandId==="quiet_wait"),false);await p.close();continue;
   }
   await p.waitForTimeout(1500);assert.equal((await events()).some(e=>e.meta.commandId===id),false);
  }
  await p.waitForFunction(id=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).events.some(e=>e.meta.commandId===id),id,{timeout:18000});
  assert.equal((await events()).filter(e=>e.meta.commandId===id).length,1);await p.close();
 }
 checks.push("M23 waiting, cancelled wait and actual response after invitation complete");

 // M24 actual pointer command for the current local time/season.
 const literary=await regressionPage({viewport:{width:390,height:844},reducedMotion:"reduce"});literary.on("pageerror",e=>errors.push(e.message));
 await literary.addInitScript(()=>{const d=new Date(),day=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;localStorage.setItem("something-cat.memory.v1",JSON.stringify({version:1,events:[],moods:[{day,mood:"normal"}]}));Math.random=()=>.1;});
 await literary.goto("http://127.0.0.1:8766/_site/");await literary.locator("#cat-front").evaluate(i=>i.decode());
 const literaryBox=await literary.locator("#cat").boundingBox();
 for(const [x,y] of [[.85,.65],[.45,.44],[.16,.73]])await literary.mouse.click(literaryBox.x+literaryBox.width*x,literaryBox.y+literaryBox.height*y);
 await literary.waitForFunction(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).events.some(e=>e.meta.commandId==="time_season"),{},{timeout:18000});
 const seasonalLine=await literary.evaluate(()=>JSON.parse(localStorage.getItem("something-cat.memory.v1")).events.find(e=>e.meta.commandId==="time_season").text);
 assert.match(seasonalLine,/^[春夏秋冬]の(?:朝|昼|夕方|夜)。/);await literary.close();
 checks.push("M24 actual pointer season command emits current local calendar reflection");
 const fallbackPage=await regressionPage({viewport:{width:390,height:844}});
 fallbackPage.on("pageerror",e=>errors.push(e.message));await fallbackPage.addInitScript(()=>{Math.random=()=>0;});
 let blocked=0;await fallbackPage.route("**/vendor/pixi.min.js",route=>{blocked++;return route.abort();});
 await fallbackPage.goto("http://127.0.0.1:8766/_site/");
 await fallbackPage.waitForFunction(()=>document.getElementById("cat").dataset.pose==="front");
 const box=await fallbackPage.locator("#cat").boundingBox();await fallbackPage.mouse.click(box.x+box.width*.85,box.y+box.height*.72);
 await fallbackPage.waitForFunction(()=>document.getElementById("cat").dataset.motionRenderer==="fallback");
 await fallbackPage.waitForFunction(()=>!document.getElementById("cat").dataset.motion);
 assert.equal(blocked,1);assert.equal(await fallbackPage.locator("#cat-front").isVisible(),true);
 checks.push("library load failure leaves the static original and bounded Canvas fallback working");
 await fallbackPage.close();
 const worldPage=await regressionPage({viewport:{width:390,height:844}});
 worldPage.on("pageerror",e=>errors.push(e.message));await worldPage.addInitScript(()=>{Math.random=()=>0;});
 await worldPage.goto("http://127.0.0.1:8766/_site/");
 await worldPage.locator("#cat-front").evaluate(i=>i.decode());
 await worldPage.mouse.click(12,120);
 await worldPage.waitForFunction(()=>document.getElementById("cat").dataset.motion==="ear-left");
 await worldPage.waitForFunction(()=>document.getElementById("cat").dataset.motion==="curious");
 await worldPage.screenshot({path:new URL("app-notice.png",dir).pathname});
 await worldPage.waitForFunction(()=>!document.getElementById("cat").dataset.motion);
 checks.push("actual mouse appearance sequences ear then tail");
 await worldPage.reload();await worldPage.locator("#cat-front").evaluate(i=>i.decode());
 await worldPage.mouse.click(12,120);
 await worldPage.waitForFunction(()=>document.getElementById("cat").dataset.motion==="ear-left");
 const b2=await worldPage.locator("#cat").boundingBox();await worldPage.mouse.click(b2.x+b2.width*.5,b2.y+b2.height*.45);
 await worldPage.waitForTimeout(1400);assert.notEqual(await worldPage.locator("#cat").getAttribute("data-motion"),"curious");
 checks.push("touch interrupts queued environmental movement");await worldPage.close();assert.deepEqual(errors,[]);
 const special=await browser.newPage({viewport:{width:320,height:700}});
 special.on("pageerror",e=>errors.push(e.message));
 await special.goto("http://127.0.0.1:8766/evaluation/experience/special-pose.html");
 await special.waitForFunction(()=>!document.getElementById("preview").disabled);
 const baseline=await special.locator("#original").evaluate(i=>({src:i.src,width:i.naturalWidth,height:i.naturalHeight,storage:localStorage.length}));
 assert.equal(baseline.width,440);assert.equal(baseline.height,440);
 assert.equal(await special.locator("#original").isVisible(),true);
 await special.locator("#preview").click();assert.equal(await special.locator("#candidate").isVisible(),true);
 assert.equal(await special.locator("#candidate").evaluate(c=>c.width),64);
 await special.screenshot({path:new URL("m36-64.png",dir).pathname});
 await special.waitForFunction(()=>!document.getElementById("original").hidden);
 assert.equal(await special.locator("#candidate").isVisible(),false);
 assert.equal(await special.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await special.setViewportSize({width:390,height:844});await special.locator('[data-size="32"]').click();
 await special.locator("#preview").click();assert.equal(await special.locator("#candidate").evaluate(c=>c.width),32);
 await special.screenshot({path:new URL("m36-32.png",dir).pathname});
 await special.keyboard.press("Escape");assert.equal(await special.locator("#original").isVisible(),true);
 await special.locator('[data-size="16"]').click();await special.locator("#preview").click();
 assert.equal(await special.locator("#candidate").evaluate(c=>c.width),16);
 await special.screenshot({path:new URL("m36-16.png",dir).pathname});
 await special.emulateMedia({reducedMotion:"reduce"});
 await special.waitForFunction(()=>document.getElementById("preview").disabled&&!document.getElementById("original").hidden);
 await special.emulateMedia({reducedMotion:"no-preference"});
 await special.setViewportSize({width:1024,height:768});await special.locator('[data-size="64"]').click();
 await special.locator("#preview").click();await special.locator("#restore").click();
 assert.equal(await special.locator("#original").isVisible(),true);
 assert.deepEqual(await special.locator("#original").evaluate(i=>({src:i.src,width:i.naturalWidth,height:i.naturalHeight,storage:localStorage.length})),baseline);
 await special.close();
 checks.push("M36 original-preserving 64/32/16 preview, timeout, Escape, explicit restore, reduced motion, mobile/desktop, no storage mutation");
 await assert.rejects(access(new URL("../../_site/evaluation/experience/special-pose.html",import.meta.url)),{code:"ENOENT"});
 checks.push("M36 evaluation excluded from public staging");assert.deepEqual(errors,[]);
 console.log("APP_MOTION_CHECKS "+JSON.stringify(checks));
}finally{await writeFile(new URL("app-results.json",dir),JSON.stringify({checks,errors},null,2));await browser.close();}
