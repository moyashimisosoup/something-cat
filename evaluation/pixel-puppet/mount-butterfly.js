/* APP-041 evaluation only. Existing environment button, speech and timing remain authoritative. */
(function(root){"use strict";
 if(!root.PixelSomethingCatPilot||!root.PIXEL_BUTTERFLY_SAMPLE)return;
 try{
  const pilot=root.PixelSomethingCatPilot.create(document.getElementById("environment"));
  try{pilot.install("butterfly",root.PIXEL_BUTTERFLY_SAMPLE,"flutter");}
  catch(e){pilot.destroy();return;}
  // Test-only observer; never present in production.
  root.catButterflyEvaluation=pilot;
  root.addEventListener("pagehide",()=>{pilot.destroy();delete root.catButterflyEvaluation;},{once:true});
 }catch{}
})(globalThis);
