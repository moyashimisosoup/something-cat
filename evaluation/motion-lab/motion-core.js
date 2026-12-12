/* Experimental original-raster rig. Not loaded by the public application. */
const MotionLab=(()=>{
 const SIZE=440;
 // Four joints following the existing curled tail; positions are provisional artwork measurements.
 const BIND=Object.freeze([[314,365],[357,362],[389,333],[386,286],[350,280]].map(Object.freeze));
 const CLIPS=Object.freeze({
  idle:{duration:1400,angle:2.0,cycles:1},
  soft:{duration:1850,angle:3.2,cycles:1},
  flick:{duration:760,angle:3.8,cycles:2},
  curious:{duration:1200,angle:3.5,cycles:1},
  twitch:{duration:630,angle:1.5,cycles:1}
 });
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
 function angleAt(name,p,i){
  if(!CLIPS[name]||!Number.isFinite(p)||p<=0||p>=1)return 0;
  const c=CLIPS[name],delay=i*.055,t=(p-delay)/(1-delay);
  if(t<=0||t>=1)return 0;
  return .60*c.angle*Math.PI/180*Math.sin(Math.PI*t)**2*Math.sin(2*Math.PI*c.cycles*t)*(0.62+i*.14);
 }
 function rig(name,p){
  let a=0,x=BIND[0][0],y=BIND[0][1];const bones=[];
  for(let i=0;i<BIND.length;i++){
   a+=angleAt(name,p,i);
   const c=Math.cos(a),s=Math.sin(a);
   bones.push({x,y,c,s});
   if(i<BIND.length-1){const dx=BIND[i+1][0]-BIND[i][0],dy=BIND[i+1][1]-BIND[i][1];x+=c*dx-s*dy;y+=s*dx+c*dy;}
  }
  return bones;
 }
 function transform(x,y,b,i){
  const dx=x-BIND[i][0],dy=y-BIND[i][1];
  return [b.x+b.c*dx-b.s*dy,b.y+b.s*dx+b.c*dy];
 }
 function nearest(x,y){
  let best={d:Infinity,i:0,t:0};
  for(let i=0;i<BIND.length-1;i++){
   const [a,b]=BIND[i],[c,d]=BIND[i+1],dx=c-a,dy=d-b;
   const t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy),0,1);
   const dist=(x-a-t*dx)**2+(y-b-t*dy)**2;
   if(dist<best.d)best={d:dist,i,t};
  }return best;
 }
 function weight(x,y){
  if(x<=314||x>=440||y<=245||y>=385)return 0;
  return smooth((x-314)/27)*smooth((440-x)/17)*smooth((y-245)/15)*smooth((385-y)/15);
 }
 function point(x,y,bones,rear=false){
  if(rear)x=SIZE-x;
  const w=weight(x,y);
  if(!w)return [rear?SIZE-x:x,y];
  const {i,t}=nearest(x,y),p=transform(x,y,bones[i],i),q=transform(x,y,bones[i+1],i+1),k=smooth(t);
  const nx=x+w*(p[0]*(1-k)+q[0]*k-x),ny=y+w*(p[1]*(1-k)+q[1]*k-y);
  return [rear?SIZE-nx:nx,ny];
 }
 function grid(rear=false){
  let xs=[0,314,324,334,344,354,364,374,384,394,404,414,424,434,440];
  if(rear)xs=xs.map(x=>SIZE-x).reverse();
  const ys=[0,245,255,265,275,285,295,305,315,325,335,345,355,365,375,385,440];
  const vertices=[],uvs=[],indices=[];
  for(const y of ys)for(const x of xs){vertices.push(x,y);uvs.push(x/SIZE,y/SIZE);}
  for(let j=0;j<ys.length-1;j++)for(let i=0;i<xs.length-1;i++){
   const a=j*xs.length+i,b=a+1,c=a+xs.length,d=c+1;indices.push(a,b,d,a,d,c);
  }
  return {vertices:new Float32Array(vertices),uvs:new Float32Array(uvs),indices:new Uint32Array(indices)};
 }
 function sample(g,name,p,rear=false,out=new Float32Array(g.vertices.length)){
  if(!CLIPS[name]||p<=0||p>=1){out.set(g.vertices);return out;}
  const bones=rig(name,p);
  for(let i=0;i<g.vertices.length;i+=2){const v=point(g.vertices[i],g.vertices[i+1],bones,rear);out[i]=v[0];out[i+1]=v[1];}
  return out;
 }
 function minAreaRatio(g,v){
  let min=Infinity;
  function area(a,b,c,arr){return (arr[b+0]-arr[a])*(arr[c+1]-arr[a+1])-(arr[b+1]-arr[a+1])*(arr[c]-arr[a]);}
  for(let i=0;i<g.indices.length;i+=3){const a=g.indices[i]*2,b=g.indices[i+1]*2,c=g.indices[i+2]*2;min=Math.min(min,area(a,b,c,v)/area(a,b,c,g.vertices));}
  return min;
 }
 return {SIZE,BIND,CLIPS,angleAt,rig,weight,point,grid,sample,minAreaRatio};
})();
if(typeof module!=="undefined")module.exports=MotionLab;
