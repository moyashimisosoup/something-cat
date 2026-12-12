/* Evaluation only: decompose the existing raster into a stationary backing
 and an alpha tail patch. No redrawing or external artwork. */
const TailLayer=(()=>{
 const SIZE=440;
 const lum=(data,i)=>.2126*data[i]+.7152*data[i+1]+.0722*data[i+2];
 function split(data,rear=false){
  if(data.length!==SIZE*SIZE*4)throw Error("expected 440px RGBA");
  const backing=new Uint8ClampedArray(data),tail=new Uint8ClampedArray(data.length);
  const idx=(x,y)=>(y*SIZE+(rear?SIZE-1-x:x))*4;
  let count=0;
  for(let y=245;y<385;y++){
   // Sample nearby visible backing on the same scanline. The bottom band
   // admits the original pale shadow as a background sample.
   const cut=y>=377?200:224;
   const samples=[];
   for(let x=314;x<440;x++)if(lum(data,idx(x,y))>=cut)samples.push(x);
   for(let x=314;x<440;x++){
    const i=idx(x,y),l=lum(data,i);if(l>=cut)continue;
    let left=-1,right=-1;
    for(const s of samples){if(s<x)left=s;else if(s>x){right=s;break;}}
    if(left<0&&right<0)continue;
    const bg=[];
    for(let c=0;c<3;c++){
     bg[c]=left<0?data[idx(right,y)+c]:right<0?data[idx(left,y)+c]:
       Math.round(data[idx(left,y)+c]+(data[idx(right,y)+c]-data[idx(left,y)+c])*(x-left)/(right-left));
    }
    const bl=.2126*bg[0]+.7152*bg[1]+.0722*bg[2];
    if(bl-l<5)continue;
    let alpha=Math.min(1,Math.max(0,(bl-l)/Math.max(1,bl-96)));
    // Ensure an in-range foreground reconstructs the source at bind pose.
    for(let c=0;c<3;c++){const v=data[i+c],b=bg[c];alpha=Math.max(alpha,v<b?(b-v)/Math.max(1,b):(v-b)/Math.max(1,255-b));}
    const a=Math.min(255,Math.ceil(alpha*255));if(!a)continue;
    for(let c=0;c<3;c++){
     backing[i+c]=bg[c];
     tail[i+c]=Math.round((data[i+c]-(1-a/255)*bg[c])/(a/255));
    }
    tail[i+3]=a;count++;
   }
  }
  return {backing,tail,count};
 }
 function canvases(image,rear=false){
  const make=()=>{const c=document.createElement("canvas");c.width=c.height=SIZE;return c;};
  const src=make(),ctx=src.getContext("2d",{willReadFrequently:true});ctx.drawImage(image,0,0,SIZE,SIZE);
  const result=split(ctx.getImageData(0,0,SIZE,SIZE).data,rear);
  const backing=make(),tail=make();
  backing.getContext("2d").putImageData(new ImageData(result.backing,SIZE,SIZE),0,0);
  tail.getContext("2d").putImageData(new ImageData(result.tail,SIZE,SIZE),0,0);
  return {backing,tail,count:result.count};
 }
 return {split,canvases};
})();
if(typeof module!=="undefined")module.exports=TailLayer;
