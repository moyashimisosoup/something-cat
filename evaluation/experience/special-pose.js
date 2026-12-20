"use strict";
// Independent, temporary source-raster preview. No Pixel Puppet code or asset
// is copied: redistribution rights for its experimental runtime are pending.
(function(){
 const original=document.getElementById("original"),candidate=document.getElementById("candidate"),
  preview=document.getElementById("preview"),restore=document.getElementById("restore"),status=document.getElementById("status"),
  sizes=[...document.querySelectorAll("[data-size]")],reduced=matchMedia("(prefers-reduced-motion: reduce)");
 let size=64,ready=false,timer=null,generation=0;
 function reset(message="原画に戻りました。"){
  generation++;clearTimeout(timer);timer=null;candidate.hidden=true;original.hidden=false;
  preview.disabled=!ready||reduced.matches||document.hidden;restore.disabled=true;status.textContent=message;
 }
 function show(){
  if(!ready||reduced.matches||document.hidden)return;
  reset();const token=generation;
  try{
   candidate.width=candidate.height=size;
   const ctx=candidate.getContext("2d");if(!ctx)throw Error("canvas unavailable");
   // Area resampling reduces aliasing. Scale-up itself is nearest-neighbor.
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
   ctx.drawImage(original,0,0,size,size);
   original.hidden=true;candidate.hidden=false;restore.disabled=false;
   status.textContent=size+" pxの候補。2.4秒後に原画へ戻ります。";
   timer=setTimeout(()=>{if(token===generation)reset();},2400);
  }catch{reset("候補を描画できないため、原画を維持します。");}
 }
 for(const b of sizes)b.addEventListener("click",()=>{
  size=Number(b.dataset.size);for(const x of sizes)x.setAttribute("aria-pressed",String(x===b));
  reset("候補を選びました。");
 });
 preview.addEventListener("click",show);restore.addEventListener("click",()=>reset());
 document.addEventListener("keydown",e=>{if(e.key==="Escape")reset();});
 document.addEventListener("visibilitychange",()=>reset(document.hidden?"原画に戻しました。":"原画を表示しています。"));
 reduced.addEventListener("change",()=>reset(reduced.matches?"動きを減らす設定のため原画を維持します。":"原画を表示しています。"));
 original.decode().then(()=>{ready=original.naturalWidth===440&&original.naturalHeight===440;reset(ready?"原画を表示しています。":"画像の寸法が一致しません。");}).catch(()=>reset("原画を読み込めません。"));
})();
