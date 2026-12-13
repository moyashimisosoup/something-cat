"use strict";
// Isolated M7 evaluator. No runtime adoption and no synthetic side/bed artwork.
// Exact source frames only; missing, unreviewed or dimension-mismatched art blocks a sequence.
const SIZE=440;
const ROUTES=Object.freeze({
 "front-to-rear-left":["front","three-quarter-left","side-left","rear-quarter-left","rear"],
 "front-to-rear-right":["front","three-quarter-right","side-right","rear-quarter-right","rear"],
 "rear-to-front-left":["rear","rear-quarter-left","side-left","three-quarter-left","front"],
 "rear-to-front-right":["rear","rear-quarter-right","side-right","three-quarter-right","front"],
 "rear-to-sleep":["rear","lowering","sleep"],
 "sleep-to-rear":["sleep","lowering","rear"]
});
const REQUIRED=Object.freeze(["sourceSha","ear","head","body","tail","color","expression"]);
function approved(frame){
 return !!frame&&frame.width===SIZE&&frame.height===SIZE&&frame.review==="approved"&&
 REQUIRED.every(k=>typeof frame[k]==="string"&&frame[k].trim())&&/^[a-f0-9]{40}$/.test(frame.sourceSha)&&
 typeof frame.path==="string"&&/^assets\/[a-z0-9-]+\.webp$/.test(frame.path);
}
function build(route,manifest,{reduced=false}={}){
 const keys=ROUTES[route];if(!keys)return null;
 const missing=keys.filter(key=>!approved(manifest?.[key]));
 if(missing.length)return {ready:false,missing,frames:[]};
 const frames=keys.map((key,i)=>({key,path:manifest[key].path,hold:i===0||i===keys.length-1?160:100}));
 return {ready:true,missing:[],frames:reduced?[frames.at(-1)]:frames};
}
function sample(sequence,elapsed){
 if(!sequence?.ready||!sequence.frames.length||!Number.isFinite(elapsed))return null;
 let t=Math.max(0,elapsed);
 for(const frame of sequence.frames){if(t<frame.hold)return frame;t-=frame.hold;}
 return sequence.frames.at(-1);
}
function create({show,allowed=()=>true,schedule=setTimeout,unschedule=clearTimeout}){
 let active=null,timer=null;
 function cancel(){const old=active;active=null;if(timer!==null)unschedule(timer);timer=null;if(old)show(old.origin);}
 function start(sequence){
  if(active||!sequence?.ready||!sequence.frames.length||!allowed())return false;
  const token={origin:sequence.frames[0],index:0};active=token;
  function advance(){
   timer=null;if(active!==token)return;
   if(!allowed()){cancel();return;}
   const frame=sequence.frames[token.index++];show(frame);
   if(token.index>=sequence.frames.length){active=null;return;}
   timer=schedule(advance,frame.hold);
  }
  advance();return true;
 }
 return {start,cancel,get active(){return active!==null;}};
}
const M7_POSES={SIZE,ROUTES,approved,build,sample,create};
if(typeof module!=="undefined")module.exports=M7_POSES;
