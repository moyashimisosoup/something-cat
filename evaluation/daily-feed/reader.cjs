"use strict";
// Isolated transport contract: caller supplies an approved reader; no URL,
// scheduler, production fetch, persistence or automatic network connection.
const {envelope,choose}=require("./snapshot.cjs");
function createReader({clock=Date.now,timeoutMs=1500}={}){
 let raw=null,highWater=-Infinity,epoch=0,controller=null;
 function clear(){epoch++;controller?.abort();controller=null;raw=null;}
 async function refresh(read){
  clear();const ticket=epoch,abort=new AbortController();controller=abort;
  let timer;
  try{
   if(typeof read!=="function")return false;
   const candidate=await Promise.race([
    Promise.resolve().then(()=>read({signal:abort.signal})),
    new Promise((_,reject)=>{timer=setTimeout(()=>{abort.abort();reject(new Error("deadline"));},Math.max(1,Math.min(5000,timeoutMs)));})
   ]);
   if(ticket!==epoch)return false;
   const e=envelope(candidate,clock());
   if(!e||e.generated<=highWater)return false;
   highWater=e.generated;raw=candidate;return true;
  }catch{return false;}
  finally{clearTimeout(timer);if(ticket===epoch)controller=null;}
 }
 return {refresh,clear,next:options=>choose(raw,clock(),options)};
}
module.exports={createReader};
