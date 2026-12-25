/* Local raster motion. The original cat artwork is never overwritten. */
const CAT_POSE=(()=>{
 const SIZE=440;
 const MOTIONS=Object.freeze({
  idle:{duration:1250,amplitude:5,cycles:1},
  soft:{duration:1700,amplitude:9,cycles:2},
  flick:{duration:650,amplitude:9,cycles:2},
  curious:{duration:950,amplitude:11,cycles:1},
  twitch:{duration:560,amplitude:4,cycles:1}
 });
 const lively=new Set(["mouse","butterfly","yarn","fish","moth"]);
 function chooseMotion({trigger="idle",resting=false,mood="normal",gesture="tap",kind="",reaction=""}={},random=Math.random){
  let name,chance;
  if(reaction==="rest_start"){name="flick";chance=1;}
  else if(resting){
   if(trigger==="idle"){name="twitch";chance=.025;}
   else if(trigger==="environment"){name="twitch";chance=.045;}
   else if(reaction==="rest_annoyed"||reaction==="rest_notice"){name="flick";chance=reaction==="rest_annoyed"?.55:.25;}
   else if(reaction==="rest_dream"){name="twitch";chance=.12;}
   else{name="twitch";chance=gesture==="tail"?.22:.03;}
  }else if(reaction==="rest_warning"||gesture==="rapid"||gesture==="belly"){name="flick";chance=.65;}
  else if(gesture==="tail"){name="soft";chance=.8;}
  else if(trigger==="environment"){name="curious";chance=lively.has(kind)?.40:.10;}
  else if(trigger==="idle"){name=mood==="cheerful"?"soft":mood==="grumpy"?"flick":"idle";chance=mood==="cheerful"?.25:mood==="sleepy"||mood==="lazy"?.045:.12;}
  else{name=mood==="grumpy"?"flick":"soft";chance=mood==="cheerful"?.12:.045;}
  return random()<chance?name:null;
 }
 // Continuous contact: react by the touched region and lean away from the hand.
 // Never repeat the previous clip, so a run of touches does not look mechanical.
 function chooseContactClip({region=null,x=null,count=1,burst=false,last=null}={},random=Math.random){
  if(random()>=(burst?count>=3?.9:.7:.35))return null;
  const left=Number.isFinite(x)?x<.45:random()<.5,ear=left?"ear-left":"ear-right",away=left?"lean-right":"lean-left";
  const clips={ear:[ear,ear,away,"shake"],face:[away,"ear-left","ear-right",left?"tilt-right":"tilt-left","shake"],belly:["flick",away,"curious","sway"],paw:[away,"twitch","curious"],tail:["flick","curious","twitch"]}[region]||["twitch",away,"ear-left","ear-right"];
  const pool=(count>=7?[...clips,"flick"]:clips).filter(c=>c!==last);
  return pool[Math.min(pool.length-1,Math.floor(random()*pool.length))]||null;
 }
 function motionAt(name,p){
  const m=MOTIONS[name];if(!m||!Number.isFinite(p)||p<=0||p>=1)return 0;
  return m.amplitude*Math.sin(Math.PI*p)*Math.sin(2*Math.PI*m.cycles*p);
 }
 function tailBand(y,offset,rear=false){
  const start=rear?0:314,end=rear?126:SIZE,pivot=rear?70:370,t=(y-245)/140;
  const shift=t<=0||t>=1?0:Math.round(Math.max(-11,Math.min(11,offset))*Math.sin(Math.PI*t))*(rear?-1:1);
  return {start,end,pivot,shift};
 }
 function touchX(x,rear){return Number.isFinite(x)&&rear?1-x:x;}
 function drawFrame(ctx,image,offset,rear){
  ctx.drawImage(image,0,0,SIZE,SIZE);
  if(!offset)return;
  for(let y=245;y<385;y+=2){
   const {start,end,pivot,shift}=tailBand(y+1,offset,rear);
   if(!shift)continue;
   ctx.drawImage(image,start,y,pivot-start,2,start,y,pivot-start+shift,2);
   ctx.drawImage(image,pivot,y,end-pivot,2,pivot+shift,y,end-pivot-shift,2);
  }
 }
 function createPoseController(cat,{random=Math.random,clock=()=>performance.now()}={}){
  const front=cat.querySelector("#cat-front"),back=cat.querySelector("#cat-rear"),canvas=cat.querySelector("#cat-motion");
  let ctx=null;try{ctx=canvas?.getContext("2d")||null;}catch{}
  const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const body=typeof CAT_BODY!=="undefined"?CAT_BODY:null,rig=body?.createRenderer(cat);
  let resting=false,rear=false,raf=null,last=-Infinity,lastClip=null,activeImage=null,finishCallback=null;
  function cancel(completed=false){
   const callback=finishCallback;finishCallback=null;
   if(raf!==null)window.cancelAnimationFrame(raf);
   raf=null;if(canvas)canvas.hidden=true;rig?.hide();delete cat.dataset.motion;delete cat.dataset.motionRenderer;
   if(activeImage)activeImage.style.visibility="";
   activeImage=null;
   if(callback)callback(completed===true);
  }
  function ready(image){return !!(image&&image.complete&&image.naturalWidth===SIZE&&image.naturalHeight===SIZE);}
  function refresh(){
   const next=resting&&ready(back);
   if(next!==rear){cancel();rear=next;last=-Infinity;}
   if(front)front.hidden=rear;
   if(back)back.hidden=!rear;
   cat.dataset.pose=rear?"rear":"front";
  }
  back?.addEventListener("load",refresh);
  reduced?.addEventListener?.("change",()=>{if(reduced.matches)cancel();});
  function setResting(value){resting=!!value;refresh();}
  function canPlay(continuation=false,gap=4000){return !!(ctx&&canvas&&!document.hidden&&!reduced?.matches&&raf===null&&(continuation||clock()-last>=gap)&&ready(rear?back:front));}
  function trigger(input={}){
   if(!canPlay())return null;
   const name=body?.choosePart({...input,resting},random)||chooseMotion({...input,resting},random);
   return name?playClip(name):null;
  }
  // Contact has a shorter pause than idle movement, but never cuts a running clip.
  function triggerContact(input={}){
   const gap=input.burst?900:1800;
   if(resting||!canPlay(false,gap))return null;
   const name=chooseContactClip({...input,last:lastClip},random);
   return name?playClip(name,{gap}):null;
  }
  function triggerSpeech(input={}){
  if(!canPlay())return null;
  const name=body?.chooseSpeechCue({...input,resting},random);
  return name?playClip(name):null;
 }
 function playClip(name,{continuation=false,onFinish=null,gap=4000}={}){
   if(!canPlay(continuation,gap))return null;
   const part=body?.PARTS[name]?name:null;
   if(!part&&!MOTIONS[name])return null;
   const now=clock(),source=rear?back:front;
   const duration=part?body.PARTS[name].duration:(typeof MotionLab!=="undefined"?MotionLab.CLIPS[name]?.duration:MOTIONS[name].duration)||MOTIONS[name].duration;
   const useRig=!part&&rig?.readyFor(source,rear);
   if(!part&&!useRig)rig?.prepare(source,rear);
   last=now;lastClip=name;activeImage=source;finishCallback=onFinish;cat.dataset.motion=name;
   function frame(time){
    if(document.hidden||reduced?.matches){cancel();return;}
    const p=Math.max(0,(time-now)/duration);
    if(p>=1){cancel(true);return;}
    try{
     if(useRig){if(!rig.draw(source,name,p,rear)){cancel();return;}canvas.hidden=true;cat.dataset.motionRenderer="rig";}
     else{rig?.hide();if(part)body.drawPart(ctx,source,name,p,rear);else drawFrame(ctx,source,motionAt(name,p),rear);canvas.hidden=false;cat.dataset.motionRenderer=part?"part":"fallback";}
     source.style.visibility="hidden";
     raf=window.requestAnimationFrame(frame);
    }catch{cancel();}
   }
   raf=window.requestAnimationFrame(frame);return name;
  }
  refresh();return {setResting,trigger,triggerContact,triggerSpeech,playClip,cancel,get rear(){return rear;}};
 }
 return {MOTIONS,chooseMotion,chooseContactClip,motionAt,tailBand,touchX,drawFrame,createPoseController};
})();
if(typeof module!=="undefined")module.exports=CAT_POSE;
