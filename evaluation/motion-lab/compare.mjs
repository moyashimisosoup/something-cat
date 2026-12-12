const {Application,Assets,MeshSimple,Texture,Sprite}=globalThis.PIXI;
const $=id=>document.getElementById(id), lab=MotionLab, base=CAT_POSE, phase=$("phase"),status=$("status"),play=$("play");
let app,layerApp,mesh,layerMesh,backSprite,layerTextures=[],grid,source,raf=null,sequence=0,ready=false;const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const ctx=$("base").getContext("2d");
function stop(){if(raf!==null)cancelAnimationFrame(raf);raf=null;}
function render(){
 if(!ready)return;
 const p=Number(phase.value)/1000,n=$("clip").value,rear=$("pose").value==="rear";
 base.drawFrame(ctx,source,base.motionAt(n,p),rear);
 lab.sample(grid,n,p,rear,mesh.vertices);
 mesh.geometry.getBuffer("aPosition").update();
 app.render();
 layerMesh.vertices.set(mesh.vertices);
 layerMesh.geometry.getBuffer("aPosition").update();
 layerApp.render();
 status.textContent="最小三角形面積比: "+lab.minAreaRatio(grid,mesh.vertices).toFixed(3)+" / "+Math.round(p*100)+"%（幾何指標、画質の保証ではありません）";
}
async function load(){
 const token=++sequence;stop();ready=false;play.disabled=true;
 const rear=$("pose").value==="rear",url=rear?"../../assets/cat-rear.webp":"../../assets/cat.webp";
 try{
  const image=new Image();image.src=url;await image.decode();const texture=await Assets.load(url);
  if(token!==sequence)return;
  if(mesh){app.stage.removeChild(mesh);mesh.destroy();}
  if(layerMesh){layerApp.stage.removeChildren();layerMesh.destroy();backSprite.destroy();for(const t of layerTextures)t.destroy(true);}
  grid=lab.grid(rear);
  mesh=new MeshSimple({texture,vertices:new Float32Array(grid.vertices),uvs:grid.uvs,indices:grid.indices});
  mesh.autoUpdate=true;app.stage.addChild(mesh);
  const split=TailLayer.canvases(image,rear);
  layerTextures=[Texture.from(split.backing),Texture.from(split.tail)];
  backSprite=new Sprite(layerTextures[0]);
  layerMesh=new MeshSimple({texture:layerTextures[1],vertices:new Float32Array(grid.vertices),uvs:grid.uvs,indices:grid.indices});
  layerMesh.autoUpdate=true;layerApp.stage.addChild(backSprite,layerMesh);
  source=image;$("still").src=url;phase.value="0";ready=true;play.disabled=false;render();
 }catch(e){status.textContent="読み込み失敗: "+e.message;}
}
try{
 app=new Application();await app.init({width:440,height:440,preference:"webgl",antialias:true,autoStart:false,backgroundAlpha:0});app.stop();$("mesh").append(app.canvas);
 layerApp=new Application();await layerApp.init({width:440,height:440,preference:"webgl",antialias:true,autoStart:false,backgroundAlpha:0});layerApp.stop();$("layered").append(layerApp.canvas);
 $("pose").addEventListener("change",load);$("clip").addEventListener("change",()=>{stop();phase.value="0";render();});phase.addEventListener("input",()=>{stop();render();});
 play.addEventListener("click",()=>{if(!ready||reduced.matches)return;stop();const start=performance.now(),duration=lab.CLIPS[$("clip").value].duration;function tick(now){phase.value=String(Math.min(1000,Math.round((now-start)/duration*1000)));render();raf=Number(phase.value)<1000?requestAnimationFrame(tick):null;}raf=requestAnimationFrame(tick);});
 function neutral(){stop();phase.value="0";render();}
 document.addEventListener("visibilitychange",()=>{if(document.hidden)neutral();});
 reduced.addEventListener("change",()=>{if(reduced.matches)neutral();});await load();
}catch(e){status.textContent="PixiJS初期化失敗: "+e.message;}
