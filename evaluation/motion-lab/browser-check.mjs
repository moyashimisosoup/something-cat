import {chromium} from "playwright";
import {PNG} from "pngjs";
import {mkdir,writeFile} from "node:fs/promises";
import assert from "node:assert/strict";
const dir=new URL("./reports/",import.meta.url);await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const results=[],errors=[];
function diff(a,b,rear){const p=PNG.sync.read(a),q=PNG.sync.read(b);assert.equal(p.width,440);assert.equal(q.width,440);assert.equal(p.height,440);assert.equal(q.height,440);let changed=0,outside=0,max=0,mae=0;for(let y=0;y<440;y++)for(let x=0;x<440;x++){const i=(y*440+x)*4;let d=0;for(let c=0;c<3;c++){const v=Math.abs(p.data[i+c]-q.data[i+c]);mae+=v;d=Math.max(d,v);}max=Math.max(max,d);if(d>8){changed++;if(y<243||y>=387||(rear?x>=128:x<312))outside++;}}return {changed,outside,max,mae:mae/(440*440*3)};}
try{
 const page=await browser.newPage({viewport:{width:1900,height:1000},deviceScaleFactor:1});
 page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")console.log("browser console:",m.text());});
 await page.goto("http://127.0.0.1:8765/evaluation/motion-lab/index.html");
 await page.waitForFunction(()=>!document.getElementById("play").disabled,{},{timeout:30000});
 const measurementStyle=await page.addStyleTag({content:"main{grid-template-columns:repeat(4,440px);gap:12px}body{max-width:1860px}canvas,img{width:440px!important;height:440px!important;position:absolute!important;top:240px!important}#still{left:24px!important}#base{left:484px!important}#mesh canvas{left:944px!important}#layered canvas{left:1404px!important}"});
 const grab=async s=>page.locator(s).screenshot({animations:"disabled"});
 const phase=async v=>{await page.locator("#phase").evaluate((el,v)=>{el.value=String(v);el.dispatchEvent(new Event("input"));},v);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));};
 for(const pose of ["front","rear"]){
  await page.locator("#pose").selectOption(pose);await page.waitForFunction(()=>!document.getElementById("play").disabled);
  await page.locator("#still").evaluate(el=>el.decode());
  await phase(0);
  const still=await grab("#still"),base=await grab("#base"),mesh=await grab("#mesh canvas"),layer=await grab("#layered canvas");
  const row={pose,neutralA:diff(still,base,pose==="rear"),neutralB:diff(still,mesh,pose==="rear"),neutralC:diff(still,layer,pose==="rear"),clips:[]};
  assert.equal(row.neutralA.changed,0,"Canvas neutral mismatch");
  assert.ok(row.neutralB.mae<3,"Pixi neutral unexpectedly different");
  assert.ok(row.neutralC.mae<.5,"Layer reconstruction unexpectedly different");
  assert.ok(row.neutralC.changed<=100,"Layer reconstruction changed too many pixels");
  for(const clip of ["idle","soft","flick","curious","twitch"]){
   await page.locator("#clip").selectOption(clip);let maxA=0,maxB=0,maxC=0,outsideB=0,outsideC=0,renderMs=[];
   for(const v of [180,350,550,730,880]){
    const t=await page.locator("#phase").evaluate((el,v)=>{const t=performance.now();el.value=String(v);el.dispatchEvent(new Event("input"));return performance.now()-t;},v);renderMs.push(t);
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const pa=diff(base,await grab("#base"),pose==="rear"),pb=diff(mesh,await grab("#mesh canvas"),pose==="rear"),pc=diff(layer,await grab("#layered canvas"),pose==="rear");
    maxA=Math.max(maxA,pa.changed);maxB=Math.max(maxB,pb.changed);outsideB=Math.max(outsideB,pb.outside);maxC=Math.max(maxC,pc.changed);outsideC=Math.max(outsideC,pc.outside);
    if(clip==="soft"&&v===350)await page.screenshot({path:new URL(pose+"-soft.png",dir).pathname});
   }
   await phase(1000);const end=diff(mesh,await grab("#mesh canvas"),pose==="rear"),endC=diff(layer,await grab("#layered canvas"),pose==="rear");
   row.clips.push({clip,maxA,maxB,maxC,outsideB,outsideC,end,endC,renderMs});
   assert.ok(maxA>0&&maxB>0,"motion did not change pixels: "+pose+" "+clip);
   assert.ok(outsideB<=20,"pixels changed outside tail region: "+outsideB);
   assert.equal(end.changed,0,"mesh failed to return to neutral");
   assert.ok(maxC>0,"layer did not change");assert.ok(outsideC<=20,"layer changed outside region");assert.equal(endC.changed,0,"layer failed to return");
  }
  results.push(row);console.log("MOTION_RESULT "+JSON.stringify(row));
 }
 await page.emulateMedia({reducedMotion:"reduce"});await phase(0);await page.locator("#play").click();await page.waitForTimeout(200);assert.equal(await page.locator("#phase").inputValue(),"0");
 await page.setViewportSize({width:390,height:844});await measurementStyle.evaluate(el=>el.remove());await page.screenshot({path:new URL("mobile-layout.png",dir).pathname,fullPage:true});
 assert.deepEqual(errors,[]);
}finally{await writeFile(new URL("results.json",dir),JSON.stringify({results,errors},null,2));await browser.close();}
