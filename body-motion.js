/* Local source-raster movements and optional independent-tail renderer.
   Static front/rear artwork is always the fallback. No external network. */
const CAT_BODY=(()=>{
 const SIZE=440;
 const PARTS=Object.freeze({"ear-left":{duration:520},"ear-right":{duration:520},breath:{duration:3400},"lean-left":{duration:1050},"lean-right":{duration:1050},"drowse-left":{duration:3400},"drowse-right":{duration:3400},stretch:{duration:1850},"tilt-left":{duration:2300},"tilt-right":{duration:2300},sway:{duration:2800},shake:{duration:760},nobi:{duration:2700}});
 function choosePart({trigger="idle",resting=false,gesture="tap",kind="",side="",reaction="",mood="normal"}={},random=Math.random){
  if(reaction==="rest_start"||reaction==="rest_warning"||gesture==="tail"||gesture==="rapid"||gesture==="belly")return null;
  if(trigger==="idle"&&resting){const roll=random();return roll<.18?"breath":roll<.24?(random()<.5?"drowse-left":"drowse-right"):null;}
  if(trigger==="idle"&&(mood==="sleepy"||mood==="lazy"))return random()<.16?"breath":null;
  if(trigger==="environment"&&["mouse","butterfly","moth","feather","leaf"].includes(kind)){
   if(random()>=(resting?.08:.28))return null;
   return side==="right"?"ear-right":"ear-left";
  }
  if(!resting&&gesture==="head"&&random()<.42)return random()<.5?"ear-left":"ear-right";
  if(trigger==="idle"&&!resting){const roll=random();if(roll<.045)return random()<.5?"ear-left":"ear-right";if(roll<.075)return "stretch";if(roll<.15)return "breath";if(roll<.19)return "nobi";if(roll<.23)return "sway";if(roll<.27)return random()<.5?"tilt-left":"tilt-right";}
  return null;
 }
 // M32: speech cues are optional, small and based on the actual utterance.
 // Anatomical touches, special gestures, commands and literary chains retain
 // their own response paths. Reuse existing bounded raster clips only.
 function chooseSpeechCue({text="",meta={},gesture="tap",resting=false,near=false,mood="normal"}={},random=Math.random){
  if(resting||near||gesture!=="tap"||typeof text!=="string"||!text)return null;
  const kind=meta.kind;
  if(!["ordinary","mood_line","daily_topic","daily_echo","world_echo","world_afterthought","generated"].includes(kind))return null;
  if(text.length>85)return null;
  const quiet=["sleepy","lazy","quiet","grumpy"].includes(mood);
  let clip=null,chance=0;
  if(/(?:眠くない|寝てない|起きてる)/.test(text)){clip="breath";chance=.36;}
  else if(/(?:眠い|昼寝|ひと休み|微睡み|まどろみ|寝たい|休憩|あくび)/.test(text)){clip="breath";chance=.28;}
  else if(/[？?]$|(?:かな|だろう|かしら)。?$/.test(text)){clip="lean";chance=.27;}
  else if(kind==="world_echo"||kind==="world_afterthought"){clip="ear";chance=.28;}
  else if(kind==="daily_echo"){clip="tail";chance=.22;}
  else if(kind==="daily_topic"&&["word","fish","animal","cat"].includes(meta.dailyForm)){clip="ear";chance=.15;}
  else if(/^(?:ふふ|いいね|面白い|楽しみ)/.test(text)){clip="tail";chance=.15;}
  else if(/(?:なんだっけ|忘れた|分からない|わからない|不思議|まだ考え中)/.test(text)){clip="tilt";chance=.35;}
  else if(/(?:寒い|冷たい|濡れ|くしゃみ|びっくり)/.test(text)){clip="shake";chance=.4;}
  else if(/(?:踊|歌|音楽|波|風)/.test(text)){clip="sway";chance=.2;}
  else if(/(?:よく寝た|起きた|のび)/.test(text)){clip="nobi";chance=.4;}
  if(!clip||random()>=chance*(quiet?.6:1))return null;
  if(clip==="ear"||clip==="lean"||clip==="tilt")return clip+(random()<.5?"-left":"-right");
  return clip==="tail"?"twitch":clip;
 }
 function partAt(name,p){
  if(!PARTS[name]||!Number.isFinite(p)||p<=0||p>=1)return 0;
  const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
  if(name.startsWith("tilt-"))return ease(p/.24)*ease((1-p)/.24); // tilts, thinks, returns
  if(name==="sway")return Math.sin(Math.PI*p)*Math.sin(4*Math.PI*p);
  if(name==="shake")return Math.sin(Math.PI*p)*Math.sin(10*Math.PI*p);
  if(name==="nobi")return p<.3?-.6*Math.sin(Math.PI*p/.3):Math.sin(Math.PI*(p-.3)/.7)**2; // crouch, then up
  return name==="breath"||name==="stretch"||name.startsWith("lean-")?Math.sin(Math.PI*p)**2:Math.sin(Math.PI*p)**2*Math.sin(2*Math.PI*p);
 }
 function bands(name,rear=false){
  if(name==="breath")return [{left:35,pivot:79,right:172,top:258,bottom:395,sign:-1},{left:221,pivot:292,right:314,top:258,bottom:395,sign:1}].map(b=>rear?{...b,left:SIZE-b.right,right:SIZE-b.left,pivot:SIZE-b.pivot,sign:-b.sign}:b);
  if(name==="ear-left"||name==="ear-right"){
   const left={left:49,pivot:89,right:173,top:16,bottom:145,sign:1},right={left:218,pivot:305,right:346,top:16,bottom:145,sign:-1};
   // The back is a mirrored silhouette. Preserve screen-side intent but reflect the opposite front ear's actual position.
   const band=name==="ear-left"?(rear?right:left):(rear?left:right);
   return [rear?{...band,left:SIZE-band.right,right:SIZE-band.left,pivot:SIZE-band.pivot,sign:-band.sign}:band];
  }
  return [];
 }
 // Rigid horizontal shift of the central raster, with fixed canvas borders and grounded base.
 // All of the face/ear pixels travel together; only the empty side margins are rescaled.
 function leanOffset(name,p,y){
  if(!["lean-left","lean-right","tilt-left","tilt-right","sway","shake"].includes(name)||!Number.isFinite(y)||y<0||y>SIZE)return 0;
  const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
  // A tilt grows toward the ears, a shake moves the head only, a sway the whole upper body.
  if(name!=="lean-left"&&name!=="lean-right"){
   const reach=name==="sway"?7*smooth((372-y)/300):name==="shake"?4*smooth((268-y)/40):13*Math.max(0,(262-y)/246);
   const v=reach*smooth((y-4)/10)*partAt(name,p);
   return v===0?0:name==="tilt-left"?-v:v;
  }
  const weight=smooth((y-8)/20)*smooth((378-y)/105);
  const magnitude=3*partAt(name,p)*weight;
  return magnitude===0?0:(name==="lean-left"?-magnitude:magnitude);
 }
 function drawLean(ctx,img,name,p){
  for(let y=8;y<378;y+=3){
   const h=Math.min(3,378-y),dx=leanOffset(name,p,y+h/2);
   if(Math.abs(dx)<.01)continue;
   ctx.drawImage(img,0,y,25,h,0,y,25+dx,h);
   ctx.drawImage(img,25,y,390,h,25+dx,y,390,h);
   ctx.drawImage(img,415,y,25,h,415+dx,y,25-dx,h);
  }
 }
 function coordinatedParts(name,p){
  if(!["drowse-left","drowse-right"].includes(name)||!Number.isFinite(p)||p<=0||p>=1)return [];
  const earStart=.46,earEnd=.66;
  const result=[{name:"breath",phase:p}];
  if(p>earStart&&p<earEnd)result.push({name:name.endsWith("left")?"ear-left":"ear-right",phase:(p-earStart)/(earEnd-earStart)});
  return result;
 }
 function drawBands(ctx,img,name,p,rear){
  const v=partAt(name,p);if(!v)return;
  for(const b of bands(name,rear)){
   const {left,pivot,right,top,bottom,sign}=b;
   for(let y=top;y<bottom;y++){
    const t=(y+.5-top)/(bottom-top);
    const offset=(name==="breath"?2.2:5.5)*sign*v*Math.sin(Math.PI*t)**2;
    if(Math.abs(offset)<.05)continue;
    ctx.drawImage(img,left,y,pivot-left,1,left,y,pivot-left+offset,1);
    ctx.drawImage(img,pivot,y,right-pivot,1,pivot+offset,y,right-pivot-offset,1);
   }
  }
 }
 // Bounded vertical stretch: translate the whole face without changing its proportions.
 // Keep all x coordinates and the bottom raster fixed. No new silhouette or pose.
 function stretchBands(p,name="stretch"){
  const lift=(name==="nobi"?13:6)*partAt(name,p);
  if(lift===0)return [];
  return [{sy:0,sh:24,dy:0,dh:24-lift},{sy:24,sh:226,dy:24-lift,dh:226},{sy:250,sh:135,dy:250-lift,dh:135+lift}];
 }
 function drawPart(ctx,img,name,p,rear=false){
  ctx.drawImage(img,0,0,SIZE,SIZE);
  if(name.startsWith("drowse-")){
   for(const part of coordinatedParts(name,p))drawBands(ctx,img,part.name,part.phase,rear);
   return;
  }
  if(!partAt(name,p))return;
  if(name.startsWith("lean-")||name.startsWith("tilt-")||name==="sway"||name==="shake"){drawLean(ctx,img,name,p);return;}
  if(name==="stretch"||name==="nobi"){for(const {sy,sh,dy,dh} of stretchBands(p,name))ctx.drawImage(img,0,sy,SIZE,sh,0,dy,SIZE,dh);return;}
  drawBands(ctx,img,name,p,rear);
 }
 let libraryPromise;
 function loadLibrary(){
  if(globalThis.PIXI)return Promise.resolve(globalThis.PIXI);
  if(!libraryPromise)libraryPromise=new Promise((resolve,reject)=>{
   const s=document.createElement("script");s.src="vendor/pixi.min.js";s.async=true;
   s.onload=()=>globalThis.PIXI?resolve(globalThis.PIXI):reject(new Error("Pixi missing"));
   s.onerror=()=>reject(new Error("Pixi unavailable"));document.head.append(s);
  });
  return libraryPromise;
 }
 function createRenderer(cat){
  let app,mesh,backSprite,grid,activeImage,activeRear=false,wantedImage,wantedRear=false,work=null,broken=false,ready=false;
  const layers=new Map();
  function hide(){if(app?.canvas)app.canvas.hidden=true;}
  function drop(){if(!app)return;app.stage.removeChildren();mesh?.destroy();backSprite?.destroy();mesh=backSprite=null;}
  async function prepare(img,rear){
   if(!img||broken)return;
   wantedImage=img;wantedRear=rear;
   if(ready&&activeImage===img&&activeRear===rear)return;
   if(work)return work;
   work=(async()=>{
    try{
     const P=await loadLibrary();
     if(!app){
      app=new P.Application();await app.init({width:SIZE,height:SIZE,preference:"webgl",antialias:true,autoStart:false,backgroundAlpha:0});app.stop();
      app.canvas.hidden=true;app.canvas.id="cat-rig";app.canvas.setAttribute("aria-hidden","true");cat.append(app.canvas);
      app.canvas.addEventListener("webglcontextlost",()=>{broken=true;ready=false;hide();});
     }
     const target=wantedImage,r=wantedRear;
     if(!target.complete||target.naturalWidth!==SIZE||target.naturalHeight!==SIZE)return;
     drop();
     let pair=layers.get(target);
     if(!pair){const split=TailLayer.canvases(target,r);pair=[P.Texture.from(split.backing),P.Texture.from(split.tail)];layers.set(target,pair);}
     grid=MotionLab.grid(r);backSprite=new P.Sprite(pair[0]);
     mesh=new P.MeshSimple({texture:pair[1],vertices:new Float32Array(grid.vertices),uvs:grid.uvs,indices:grid.indices});
     mesh.autoUpdate=true;app.stage.addChild(backSprite,mesh);
     activeImage=target;activeRear=r;ready=true;
    }catch{broken=true;ready=false;hide();}
    finally{work=null;}
   })();return work;
  }
  function draw(img,name,p,rear){
   if(!ready||broken||activeImage!==img||activeRear!==rear||!MotionLab.CLIPS[name])return false;
   try{
    MotionLab.sample(grid,name,p,rear,mesh.vertices);mesh.geometry.getBuffer("aPosition").update();app.render();app.canvas.hidden=false;return true;
   }catch{broken=true;ready=false;hide();return false;}
  }
  return {prepare,draw,hide,readyFor:(img,rear)=>ready&&!broken&&activeImage===img&&activeRear===rear};
 }
 return {PARTS,choosePart,chooseSpeechCue,partAt,bands,drawPart,leanOffset,coordinatedParts,stretchBands,createRenderer};
})();
if(typeof module!=="undefined")module.exports=CAT_BODY;
