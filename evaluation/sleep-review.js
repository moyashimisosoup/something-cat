"use strict";
// Evaluation-only playback; no production state and no candidate approval.
const SLEEP_REVIEW=(()=>{
 const FRAME_SPECS=Object.freeze({
  front:{path:"../assets/cat.webp",sha:"0f231c83af43f7c5f3f34764ae298b0178f1e851",review:"existing"},
  rear:{path:"../assets/cat-rear.webp",sha:"3dcfc13c08035a08f88fde8736830a2d8ffa6b92",review:"existing"},
  sleep:{path:"pose-candidates/m9-sleep.webp",sha:"784ed7955500d02ad4242606a674f2e9d0f9f7c4",review:"candidate"}
 });
 const ROUTES=Object.freeze({rest:["front","rear","sleep"],wake:["sleep","rear","front"]});
 function plan(route,loaded,{reduced=false}={}){
  const keys=ROUTES[route];if(!keys)return null;
  if(keys.some(k=>!loaded?.[k]||loaded[k].naturalWidth!==440||loaded[k].naturalHeight!==440))return null;
  return (reduced?[keys.at(-1)]:keys).map(key=>({key,hold:key==="sleep"?1100:650}));
 }
 function create({show,allowed=()=>true,schedule=setTimeout,unschedule=clearTimeout}){
  let token=null,timer=null;
  function cancel(){const prev=token;token=null;if(timer!==null)unschedule(timer);timer=null;if(prev)show(prev.frames[0].key);}
  function start(frames){
   if(token||!frames?.length||!allowed())return false;
   const state={frames,index:0};token=state;
   function advance(){
    if(token!==state)return;timer=null;
    if(!allowed()){cancel();return;}
    const f=frames[state.index++];show(f.key);
    if(state.index===frames.length){token=null;return;}
    timer=schedule(advance,f.hold);
   }advance();return true;
  }
  return {start,cancel,get active(){return token!==null;}};
 }
 return {FRAME_SPECS,ROUTES,plan,create};
})();
if(typeof module!=="undefined")module.exports=SLEEP_REVIEW;
