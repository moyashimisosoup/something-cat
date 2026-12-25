const {test}=require("node:test"),assert=require("node:assert/strict");
const P=require("../presence.js"),B=require("../body-motion.js"),POSE=require("../pose.js");
function timers(){let now=0,id=0;const q=new Map();return {clock:()=>now,schedule:(f,ms)=>{q.set(++id,{f,at:now+ms});return id;},unschedule:i=>q.delete(i),run(ms){const end=now+ms;for(;;){const n=[...q].filter(([,x])=>x.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!n)break;q.delete(n[0]);now=n[1].at;n[1].f();}now=end;},get size(){return q.size;}};}
test("the stretch follows the hand, stays bounded and ignores a tremble",()=>{
 assert.equal(P.shape(5),null);assert.equal(P.shape(NaN),null);let last=1;
 for(const d of [20,60,150,400,5000]){const s=P.shape(d);assert.equal(s.side,"down");assert.ok(s.y>=last&&s.y<=1.24&&s.x>=.94);last=s.y;}
 for(const d of [-20,-400,-5000]){const s=P.shape(d);assert.equal(s.side,"up");assert.ok(s.y>=.78&&s.y<1&&s.x<=1.09);}
});
test("letting go gets an answer, and too many pulls get a refusal",()=>{
 let t=0;const p=P.createPull({clock:()=>t,random:()=>0});
 assert.equal(p.release(20),null);
 assert.equal(p.release(100).tone,"down");assert.equal(p.release(-100).tone,"up");p.release(100);
 assert.equal(p.release(100).tone,"many");p.release(100);p.release(100);assert.equal(p.release(100).tone,"enough");
 assert.ok(p.shape(400).y<1.07,"a tired cat hardly stretches");
 t+=30000;assert.equal(p.release(100).tone,"down");
});
test("a resting cat only mumbles about a pull",()=>{
 const p=P.createPull({clock:()=>0,random:()=>.1});assert.equal(p.release(100,{resting:true}).kind,"rest_pull");
 assert.equal(P.createPull({clock:()=>0,random:()=>.9}).release(100,{resting:true}),null);
});
function setup(o={}){const T=timers(),moves=[],said=[];const d=P.createDistance({...T,schedule:T.schedule,unschedule:T.unschedule,clock:T.clock,random:()=>0,move:(to,x)=>moves.push([to,!!x.quiet]),say:t=>said.push(t),...o});return {T,d,moves,said};}
test("distance is rare: not in the first touches, and not twice in a row",()=>{
 const {T,d,moves}=setup();for(let i=0;i<P.RULES.minTouches-1;i++)assert.equal(d.counted(),false);
 assert.equal(d.counted(),true);assert.equal(d.where,"far");T.run(60000);assert.equal(d.where,"home");
 assert.equal(d.counted(),false);T.run(P.RULES.pauseMs);assert.equal(d.counted(),true);assert.equal(moves.length,3);
});
test("far speech is unintelligible, and the cat always comes back by itself",()=>{
 const {T,d,said}=setup();assert.equal(d.go("far"),true);assert.equal(d.go("near"),false);T.run(60000);
 assert.equal(d.where,"home");assert.equal(T.size,0);
 assert.equal(said.length,5);assert.equal(new Set(said.slice(0,3)).size,3);
 for(const x of said.slice(0,3))assert.match(x,/^[…ぁぃぅぇぉん]+$/);
 // Back home it asks, then tells what the last call really was.
 assert.ok(P.FAR_ASK.includes(said[3]));const told=said[4].match(/^「(.+)」って、言ったんだよ。$/)[1];assert.ok(P.FAR_TALK.includes(told));assert.equal(P.faint(told),said[2]);
 for(const x of P.FAR_TALK)assert.match(P.faint(x),/^……[ぁぃぅぇぉん…]+……$/);
 const plain=setup({random:()=>.9});plain.d.go("far");plain.T.run(60000);assert.ok(P.AWAY_LINES.farBack.includes(plain.said.at(-1)));
});
test("a far cat answers the first call from there and comes on the second; a near one leaves at once",()=>{
 const {T,d}=setup();assert.equal(d.touch(),false);d.go("far");
 assert.equal(d.touch(),true);assert.equal(d.where,"far");d.touch();assert.equal(d.where,"home");
 T.run(5000);d.go("near");d.touch();assert.equal(d.where,"home");
});
test("rest or leaving the page returns the cat silently, and a refusal changes nothing",()=>{
 const {T,d,said,moves}=setup();d.go("near");d.home({quiet:true});T.run(60000);assert.deepEqual(said,[]);assert.deepEqual(moves.at(-1),["home",true]);
 assert.equal(setup({allowed:()=>false}).d.go("far"),false);
});
test("new movements start and end on the original drawing and keep the base still",()=>{
 for(const n of ["tilt-left","tilt-right","sway","shake","nobi"]){assert.ok(B.PARTS[n]);assert.equal(B.partAt(n,0),0);assert.equal(B.partAt(n,1),0);assert.ok(Math.abs(B.partAt(n,.001))<.05&&Math.abs(B.partAt(n,.999))<.05);}
 for(const n of ["tilt-left","tilt-right","sway","shake"])for(let p=.01;p<1;p+=.01){for(let y=0;y<440;y+=3)assert.ok(Math.abs(B.leanOffset(n,p,y))<=14);assert.equal(B.leanOffset(n,p,378)+0,0);assert.equal(B.leanOffset(n,p,0)+0,0);}
 for(let p=.01;p<1;p+=.01){const b=B.stretchBands(p,"nobi");if(!b.length)continue;assert.ok(Math.abs(b.at(-1).dy+b.at(-1).dh-385)<1e-9);assert.ok(b.every(x=>x.dh>0));}
 assert.ok(B.leanOffset("tilt-left",.5,60)<0&&B.leanOffset("tilt-right",.5,60)>0);
});
test("contact clips all exist",()=>{
 for(const region of ["ear","face","belly","paw","tail","body"])for(let r=0;r<1;r+=.02){const c=POSE.chooseContactClip({region,x:.3,burst:true,count:8},()=>r);if(c)assert.ok(B.PARTS[c]||POSE.MOTIONS[c],c);}
});
test("pinching answers by direction, ignores small slips and tires of repetition",()=>{
 let now=0;const make=()=>P.createPinch({clock:()=>now,random:()=>0});
 assert.equal(make().release(1.05),null);assert.equal(make().release(.95),null);assert.equal(make().release(NaN),null);assert.equal(make().release(0),null);
 assert.equal(make().release(1.6).tone,"bigger");assert.equal(make().release(.5).tone,"smaller");
 assert.equal(make().release(.5,{back:true}).tone,"back");assert.equal(make().release(1.6,{resting:true}),null);
 const p=make();for(let i=0;i<4;i++)assert.equal(p.release(1.6).tone,"bigger");assert.equal(p.release(1.6).tone,"many");
 now+=30000;assert.equal(p.release(1.6).tone,"bigger");
});
test("only closing fingers shrink the cat, evenly and never to nothing",()=>{
 assert.equal(P.pinchShape(1.5),null);assert.equal(P.pinchShape(.97),null);assert.equal(P.pinchShape(0),null);
 let last=1;for(const r of [.9,.7,.5,.2,.01]){const s=P.pinchShape(r);assert.equal(s.x,s.y);assert.ok(s.x<last&&s.x>=.55);last=s.x;}
});
