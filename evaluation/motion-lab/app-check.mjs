import {chromium} from "playwright";
import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
const dir=new URL("./reports/",import.meta.url);await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const errors=[],checks=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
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
 for(let i=0;i<16;i++)await click(.5,.45);
 await page.waitForFunction(()=>document.getElementById("cat").dataset.pose==="rear");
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
 const leanPage=await browser.newPage({viewport:{width:390,height:844}});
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
 const fallbackPage=await browser.newPage({viewport:{width:390,height:844}});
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
 const worldPage=await browser.newPage({viewport:{width:390,height:844}});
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
 console.log("APP_MOTION_CHECKS "+JSON.stringify(checks));
}finally{await writeFile(new URL("app-results.json",dir),JSON.stringify({checks,errors},null,2));await browser.close();}
