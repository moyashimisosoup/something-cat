/* Finite, interruptible behaviour sequences. No DOM, storage or renderer dependency. */
const CAT_DIRECTOR=(()=>{
 const CLIPS=Object.freeze(["ear-left","ear-right","idle","soft","flick","curious","twitch","breath","lean-left","lean-right"]);
 const interesting=new Set(["mouse","butterfly","moth","yarn","fish","feather","leaf","light"]);
 function plan({kind,side,phase,resting=false,mood="normal"}={},random=Math.random){
  if(resting||phase!=="appear"||!interesting.has(kind))return null;
  const quiet=["sleepy","lazy","quiet","grumpy"].includes(mood);
  const chance=kind==="mouse"?.52:kind==="butterfly"||kind==="moth"?.42:.25;
  if(random()>=chance*(quiet?.35:1))return null;
  const ear=side==="right"?"ear-right":"ear-left";
  const tail=kind==="leaf"||kind==="feather"?"idle":kind==="yarn"?"soft":"curious";
  const steps=[{clip:ear,gap:0}];
  const gap=180+Math.floor(random()*260);
  // In a small fraction of lively encounters, shift weight toward the object before the tail.
  // Keep the original two-step path for quiet moods and most encounters.
  const roll=random();
  if(!quiet&&["mouse","butterfly","moth"].includes(kind)&&roll>=.72&&roll<.88)
   steps.push({clip:side==="right"?"lean-right":"lean-left",gap});
  steps.push({clip:tail,gap});
  return {name:"notice-"+kind,steps};
 }
 function create({play,stop,allowed=()=>true,schedule=setTimeout,unschedule=clearTimeout,random=Math.random}){
  let active=null,timer=null;
  function cancel(stopClip=true){
   const previous=active;active=null;
   if(timer!==null){unschedule(timer);timer=null;}
   if(previous&&stopClip)stop();
  }
  function start(input){
   if(active)return null;
   const p=plan(input,random);if(!p||!allowed(input))return null;
   const token={input,plan:p,index:0};active=token;
   function step(){
    timer=null;
    if(active!==token)return;
    if(!allowed(input)){cancel(false);return;}
    const item=p.steps[token.index];
    const played=play(item.clip,{continuation:token.index>0,onFinish:completed=>{
     if(active!==token)return;
     if(!completed){cancel(false);return;}
     token.index++;
     if(token.index===p.steps.length){cancel(false);return;}
     timer=schedule(step,p.steps[token.index].gap);
    }});
    if(!played)cancel(false);
   }
   step();return active===token?p.name:null;
  }
  return {start,cancel,get active(){return active!==null;}};
 }
 return {CLIPS,plan,create};
})();
if(typeof module!=="undefined")module.exports=CAT_DIRECTOR;
