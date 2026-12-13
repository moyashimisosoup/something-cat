"use strict";
// Evaluation only: manually bounded crops on the saved 512px candidate sheet.
// No background removal, automatic approval or overwrite of original images.
const POSE_REVIEW=(()=>{
 const SIZE=440;
 const CROPS=Object.freeze({
  side:{rect:[24,10,221,239],label:"横向き",height:370},
  quarter:{rect:[267,10,234,239],label:"斜め向き",height:370},
  curl:{rect:[12,312,233,177],label:"丸まる",height:228},
  loaf:{rect:[261,307,243,180],label:"伏せる",height:230}
 });
 function geometry(key,{height,baseline=399}={}){
  const c=CROPS[key];if(!c)return null;
  const [sx,sy,sw,sh]=c.rect, h=Math.min(395,Math.max(100,Number.isFinite(height)?height:c.height));
  const scale=Math.min(h/sh,408/sw),dw=sw*scale,dh=sh*scale, bottom=Math.max(dh,Math.min(432,baseline));
  return {sx,sy,sw,sh,dx:(SIZE-dw)/2,dy:bottom-dh,dw,dh,scale};
 }
 function draw(ctx,sheet,key,opts){
  const g=geometry(key,opts);if(!g||sheet.naturalWidth!==512||sheet.naturalHeight!==512)return false;
  ctx.clearRect(0,0,SIZE,SIZE);ctx.fillStyle="#f7f3ec";ctx.fillRect(0,0,SIZE,SIZE);
  ctx.drawImage(sheet,g.sx,g.sy,g.sw,g.sh,g.dx,g.dy,g.dw,g.dh);return true;
 }
 return {SIZE,CROPS,geometry,draw};
})();
if(typeof module!=="undefined")module.exports=POSE_REVIEW;
