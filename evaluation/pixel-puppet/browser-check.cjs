"use strict";
const {chromium}=require("../motion-lab/node_modules/playwright"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http"),crypto=require("node:crypto");
const root=path.resolve(__dirname,"../.."),stage=path.join(root,"_pixel_eval"),production=path.join(root,"_site"),reports=path.join(__dirname,"reports");
fs.mkdirSync(reports,{recursive:true});
const sha=f=>crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
for(const n of ["cat.webp","cat-rear.webp"])assert.equal(sha(path.join(stage,"assets",n)),sha(path.join(production,"assets",n)));
assert.equal(fs.existsSync(path.join(production,"pixel-eval")),false);assert.ok(!fs.readFileSync(path.join(production,"index.html"),"utf8").includes("pixel-eval/"));
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".webp":"image/webp",".ttf":"font/ttf"};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,"http://localhost"),name=path.resolve(stage,"."+u.pathname+(u.pathname.endsWith("/")?"index.html":""));if(!name.startsWith(stage+path.sep))return res.writeHead(403).end();res.writeHead(200,{"Content-Type":types[path.extname(name)]||"application/octet-stream"}).end(fs.readFileSync(name));}catch{res.writeHead(404).end();}});
(async()=>{let browser;try{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));const url="http://127.0.0.1:"+server.address().port+"/";
 browser=await chromium.launch({headless:true,args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 const errors=[],external=[];
 for(const [label,viewport] of [["mobile",{width:390,height:844}],["desktop",{width:1280,height:800}]]){
  const page=await browser.newPage({viewport});page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>{if(!r.url().startsWith(url))external.push(r.url());});
  await page.addInitScript(()=>{window.rolls=[];Math.random=()=>window.rolls.shift()??.99;});
  await page.goto(url);await page.locator("#cat-front").evaluate(i=>i.decode());
  await page.waitForFunction(()=>!!window.catButterflyEvaluation);
  await page.evaluate(()=>window.rolls=[0,.4,.1,0,.99]);await page.mouse.click(12,120);
  const obj=page.locator('.environment-object[data-kind="butterfly"]'),canvas=obj.locator("canvas[data-pixel-pilot]");
  await canvas.waitFor();assert.equal(await obj.getAttribute("aria-label"),"蝶");assert.equal(await obj.locator("svg").isVisible(),false);
  assert.deepEqual(await canvas.evaluate(c=>[c.width,c.height]),[16,16]);
  await page.waitForFunction(()=>window.catButterflyEvaluation.snapshot()?.state.clip==="flutter");
  const frames=await page.evaluate(async()=>{const hashes=new Set();for(let i=0;i<15;i++){const v=window.catButterflyEvaluation.snapshot();if(v)hashes.add([...v.state.pixels].join(""));await new Promise(r=>setTimeout(r,45));}return hashes.size;});
  assert.ok(frames>=2,"animation changed pixels");
  await page.screenshot({path:path.join(reports,label+"-butterfly.png")});
  await page.emulateMedia({reducedMotion:"reduce"});await page.waitForFunction(()=>window.catButterflyEvaluation.snapshot()?.state.clip===null);
  assert.deepEqual(await page.evaluate(()=>[...catButterflyEvaluation.snapshot().state.pixels]),await page.evaluate(()=>[...PixelPuppet.compile(PIXEL_BUTTERFLY_SAMPLE).original]));
  await page.emulateMedia({reducedMotion:"no-preference"});await page.waitForFunction(()=>catButterflyEvaluation.snapshot()?.state.clip==="flutter");
  await obj.focus();await obj.press("Enter");await obj.waitFor({state:"detached"});await page.waitForFunction(()=>catButterflyEvaluation.snapshot()===null);
  await page.close();
 }
 // Missing asset/bootstrap preserves the original SVG and its normal interaction.
 const fallback=await browser.newPage({viewport:{width:390,height:844}});
 await fallback.addInitScript(()=>{window.rolls=[];Math.random=()=>window.rolls.shift()??.99;});
 await fallback.route("**/pixel-eval/asset.js",route=>route.fulfill({status:200,contentType:"text/javascript",body:"/* absent sample */"}));
 await fallback.goto(url);await fallback.locator("#cat-front").evaluate(i=>i.decode());await fallback.evaluate(()=>window.rolls=[0,.4,.1,0,.99]);await fallback.mouse.click(12,120);
 const obj=fallback.locator('.environment-object[data-kind="butterfly"]');await obj.waitFor();assert.equal(await obj.locator("svg").isVisible(),true);assert.equal(await obj.locator("canvas").count(),0);
 await fallback.emulateMedia({reducedMotion:"reduce"});await obj.click();await obj.waitFor({state:"detached"});await fallback.close();
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("M17 delivered butterfly: staged APP-041 mobile/desktop animation, reduced motion, removal, SVG fallback, no external requests, original cat bytes PASS");
 }finally{await browser?.close();if(server.listening)await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
